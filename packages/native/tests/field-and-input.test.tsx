import './rn-mock.tsx';
import type { NativeIconProps } from '../src/components/Icons.tsx';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Field, FieldError, FieldErrorIcon, FieldErrorText, FieldHelper, FieldLabel } =
  await import('../src/components/Field.tsx');
const { Input, INPUT_SIZES, InputField, InputIcon } = await import('../src/components/Input.tsx');
const { InputGroup, InputGroupAddon, InputGroupText } =
  await import('../src/components/InputGroup.tsx');

function MockIcon({ size, color }: NativeIconProps) {
  return <svg data-icon="" data-size={String(size)} data-color={String(color)} />;
}

describe('Field & FieldError', () => {
  it('propagates failure and disabled tones across FieldLabel, Input, and FieldError in both themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const invalidHtml = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Field invalid>
            <FieldLabel>Email</FieldLabel>
            <Input>
              <InputIcon as={MockIcon} />
              <InputField value="bad" placeholder="Email" />
            </Input>
            <FieldHelper>Work email only.</FieldHelper>
            <FieldError>
              <FieldErrorIcon as={MockIcon} />
              <FieldErrorText>Invalid email</FieldErrorText>
            </FieldError>
          </Field>
        </ThemeProvider>
      );

      expect(invalidHtml).toContain(`&quot;color&quot;:&quot;${tokens.colors.failureInk}&quot;`);
      expect(invalidHtml).toContain(`&quot;borderColor&quot;:&quot;${tokens.colors.failure}&quot;`);
      expect(invalidHtml).toContain(`data-color="${tokens.colors.failureInk}"`);
      expect(invalidHtml).toContain('data-role="alert"');
      expect(invalidHtml).toContain('Invalid email');

      const disabledHtml = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Field disabled>
            <FieldLabel>Locked</FieldLabel>
            <Input>
              <InputField value="locked" />
            </Input>
          </Field>
        </ThemeProvider>
      );

      expect(disabledHtml).toContain(`&quot;color&quot;:&quot;${tokens.colors.inkDisabled}&quot;`);
      expect(disabledHtml).toContain('data-editable="false"');
    }
  });

  it('hides FieldError when message is empty and supports errors[] and render-prop children', () => {
    const emptyErrorHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Field invalid={false}>
          <FieldLabel>Email</FieldLabel>
          <Input>
            <InputField value="" />
          </Input>
          <FieldError>
            <FieldErrorIcon as={MockIcon} />
            <FieldErrorText>{undefined}</FieldErrorText>
          </FieldError>
        </Field>
      </ThemeProvider>
    );
    expect(emptyErrorHtml).not.toContain('data-role="alert"');

    const undefinedFieldEmptyErrorHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Field>
          <FieldLabel>Email</FieldLabel>
          <FieldError>
            <FieldErrorIcon as={MockIcon} />
            <FieldErrorText>{undefined}</FieldErrorText>
          </FieldError>
        </Field>
      </ThemeProvider>
    );
    expect(undefinedFieldEmptyErrorHtml).not.toContain('data-role="alert"');

    const renderPropHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Field invalid required>
          {({ invalid, required }) => (
            <>
              <FieldLabel>{required ? 'Required field' : 'Optional'}</FieldLabel>
              <FieldError errors={[{ message: 'Must not be empty' }]}>
                {({ message }) => (
                  <FieldErrorText>{invalid ? `ERR: ${message}` : message}</FieldErrorText>
                )}
              </FieldError>
            </>
          )}
        </Field>
      </ThemeProvider>
    );
    expect(renderPropHtml).toContain('Required field');
    expect(renderPropHtml).toContain('ERR: Must not be empty');
  });

  it('throws when Field or FieldError parts render outside their root', () => {
    expect(() => renderToStaticMarkup(<FieldLabel>Orphan</FieldLabel>)).toThrow(
      '<Field> part must be rendered inside <Field>.'
    );
    expect(() => renderToStaticMarkup(<FieldHelper>Orphan</FieldHelper>)).toThrow(
      '<Field> part must be rendered inside <Field>.'
    );
    expect(() => renderToStaticMarkup(<FieldErrorText>Orphan</FieldErrorText>)).toThrow(
      '<FieldError> part must be rendered inside <FieldError>.'
    );
    expect(() => renderToStaticMarkup(<FieldErrorIcon as={MockIcon} />)).toThrow(
      '<FieldError> part must be rendered inside <FieldError>.'
    );
  });
});

describe('Input & InputGroup', () => {
  it('renders Input sizes, ghost variant, and InputGroup addons in both themes', () => {
    const dark = getTokensForTheme('dark');
    for (const size of INPUT_SIZES) {
      const html = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <InputGroup size={size}>
            <InputGroupAddon align="inline-start">
              <InputGroupText>$</InputGroupText>
            </InputGroupAddon>
            <Input>
              <InputIcon as={MockIcon} />
              <InputField placeholder="0.00" />
            </Input>
            <InputGroupAddon align="inline-end">
              <InputGroupText>USD</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </ThemeProvider>
      );
      expect(html).toContain('data-role="group"');
      expect(html).toContain('$');
      expect(html).toContain('USD');
      expect(html).toContain(`data-placeholder-color="${dark.colors.inkPlaceholder}"`);
      expect(html).toContain('data-auto-capitalize="none"');
      expect(html).toContain(size === 'sm' ? '&quot;fontSize&quot;:12' : '&quot;fontSize&quot;:15');
    }

    const ghostHtml = renderToStaticMarkup(
      <ThemeProvider theme="light">
        <Input variant="ghost">
          <InputField placeholder="Ghost" />
        </Input>
      </ThemeProvider>
    );
    expect(ghostHtml).toContain('&quot;borderColor&quot;:&quot;transparent&quot;');
  });

  it('throws when Input or InputGroup parts render outside their root', () => {
    expect(() => renderToStaticMarkup(<InputField />)).toThrow(
      '<Input> part must be rendered inside <Input>.'
    );
    expect(() => renderToStaticMarkup(<InputIcon as={MockIcon} />)).toThrow(
      '<Input> part must be rendered inside <Input>.'
    );
    expect(() => renderToStaticMarkup(<InputGroupAddon />)).toThrow(
      '<InputGroup> part must be rendered inside <InputGroup>.'
    );
    expect(() => renderToStaticMarkup(<InputGroupText>$</InputGroupText>)).toThrow(
      '<InputGroup> part must be rendered inside <InputGroup>.'
    );
  });
});
