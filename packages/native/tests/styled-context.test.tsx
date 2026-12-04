import type { ReactNode } from 'react';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { createStyledContext } from '../src/lib/styled-context.tsx';

describe('createStyledContext', () => {
  it('provides values from root to child parts and throws when rendered outside root', () => {
    const [ButtonProvider, useButtonStyle] = createStyledContext<{
      variant: 'ghost' | 'danger';
      size: 'sm' | 'md';
    }>('Button');

    function ButtonText({ children }: { children: string }) {
      const { variant, size } = useButtonStyle();
      return (
        <span data-variant={variant} data-size={size}>
          {children}
        </span>
      );
    }

    const html = renderToStaticMarkup(
      <ButtonProvider value={{ variant: 'danger', size: 'sm' }}>
        <ButtonText>Delete</ButtonText>
      </ButtonProvider>
    );

    expect(html).toContain('data-variant="danger"');
    expect(html).toContain('data-size="sm"');
    expect(html).toContain('Delete');

    expect(() => renderToStaticMarkup(<ButtonText>Orphan</ButtonText>)).toThrow(
      '<Button> part must be rendered inside <Button>.'
    );
  });

  it('keeps nested distinct component contexts isolated', () => {
    const [CalloutProvider, useCalloutStyle] = createStyledContext<{ tone: string }>('Callout');
    const [BadgeProvider, useBadgeStyle] = createStyledContext<{ hue: string }>('Badge');

    function Callout({ tone, children }: { tone: string; children: ReactNode }) {
      return <CalloutProvider value={{ tone }}>{children}</CalloutProvider>;
    }
    function CalloutText({ children }: { children: string }) {
      const { tone } = useCalloutStyle();
      return <span data-callout-tone={tone}>{children}</span>;
    }
    function Badge({ hue, children }: { hue: string; children: ReactNode }) {
      return <BadgeProvider value={{ hue }}>{children}</BadgeProvider>;
    }
    function BadgeText({ children }: { children: string }) {
      const { hue } = useBadgeStyle();
      return <span data-badge-hue={hue}>{children}</span>;
    }

    const html = renderToStaticMarkup(
      <Callout tone="warning">
        <CalloutText>Trial ends soon</CalloutText>
        <Badge hue="green">
          <BadgeText>Active</BadgeText>
        </Badge>
      </Callout>
    );

    expect(html).toContain('data-callout-tone="warning"');
    expect(html).toContain('data-badge-hue="green"');
  });

  it('supports child-to-parent reporting through callbacks put in context by the root', () => {
    const [FieldProvider, useFieldStyle] = createStyledContext<{
      registerError: (message: string) => void;
    }>('TextField');

    const reported: string[] = [];

    function FieldError({ message }: { message: string }) {
      const { registerError } = useFieldStyle();
      registerError(message);
      return <span>{message}</span>;
    }

    const html = renderToStaticMarkup(
      <FieldProvider value={{ registerError: (msg) => reported.push(msg) }}>
        <FieldError message="Use letters and numbers." />
      </FieldProvider>
    );

    expect(reported).toEqual(['Use letters and numbers.']);
    expect(html).toContain('Use letters and numbers.');
  });
});
