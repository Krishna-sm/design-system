import './rn-mock.tsx';
import type { NativeIconProps } from '../src/components/Icons.tsx';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Field } = await import('../src/components/Field.tsx');
const { Checkbox, CheckboxIndicator, CheckboxLabel } =
  await import('../src/components/Checkbox.tsx');
const { Radio, RadioGroup, RadioIndicator, RadioLabel } =
  await import('../src/components/RadioGroup.tsx');
const {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} = await import('../src/components/Select.tsx');
const { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon, TabsTabText } =
  await import('../src/components/Tabs.tsx');
const { ToggleSwitch, TOGGLE_SWITCH_SIZES, ToggleSwitchLabel } =
  await import('../src/components/ToggleSwitch.tsx');

function MockIcon({ size, color }: NativeIconProps) {
  return <svg data-icon="" data-size={String(size)} data-color={String(color)} />;
}

describe('Checkbox', () => {
  it('sets checkbox accessibility role/state, inherits Field invalid state, and supports render-prop', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const checkedHtml = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Checkbox checked>
            <CheckboxIndicator />
            <CheckboxLabel>I agree</CheckboxLabel>
          </Checkbox>
        </ThemeProvider>
      );
      expect(checkedHtml).toContain('data-role="checkbox"');
      expect(checkedHtml).toContain('data-checked="true"');
      expect(checkedHtml).toContain(
        `&quot;backgroundColor&quot;:&quot;${tokens.colors.accent}&quot;`
      );

      const invalidHtml = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Field invalid>
            <Checkbox defaultChecked={false}>
              {({ invalid }) => (
                <>
                  <CheckboxIndicator />
                  <CheckboxLabel>{invalid ? 'Must accept' : 'Accept'}</CheckboxLabel>
                </>
              )}
            </Checkbox>
          </Field>
        </ThemeProvider>
      );
      expect(invalidHtml).toContain('Must accept');
      expect(invalidHtml).toContain(`&quot;color&quot;:&quot;${tokens.colors.failureInk}&quot;`);
    }

    const mixedHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Checkbox indeterminate>
          <CheckboxIndicator />
          <CheckboxLabel>Select all</CheckboxLabel>
        </Checkbox>
      </ThemeProvider>
    );
    expect(mixedHtml).toContain('data-checked="mixed"');
  });

  it('throws when Checkbox parts render outside Checkbox', () => {
    expect(() => renderToStaticMarkup(<CheckboxIndicator />)).toThrow(
      '<Checkbox> part must be rendered inside <Checkbox>.'
    );
    expect(() => renderToStaticMarkup(<CheckboxLabel>Orphan</CheckboxLabel>)).toThrow(
      '<Checkbox> part must be rendered inside <Checkbox>.'
    );
  });
});

describe('RadioGroup', () => {
  it('renders radiogroup/radio roles, selected state, and throws on orphan parts', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <RadioGroup value="pro">
          <Radio value="free">
            <RadioIndicator />
            <RadioLabel>Free</RadioLabel>
          </Radio>
          <Radio value="pro">
            <RadioIndicator />
            <RadioLabel>Pro</RadioLabel>
          </Radio>
        </RadioGroup>
      </ThemeProvider>
    );
    expect(html).toContain('data-role="radiogroup"');
    expect(html).toContain('data-role="radio"');
    expect(html).toContain('data-selected="true"');
    expect(html).toContain('data-selected="false"');
    expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${dark.colors.accent}&quot;`);

    expect(() =>
      renderToStaticMarkup(
        <Radio value="free">
          <RadioIndicator />
        </Radio>
      )
    ).toThrow('<RadioGroup> part must be rendered inside <RadioGroup>.');
    expect(() => renderToStaticMarkup(<RadioIndicator />)).toThrow(
      '<Radio> part must be rendered inside <Radio>.'
    );
    expect(() => renderToStaticMarkup(<RadioLabel>Orphan</RadioLabel>)).toThrow(
      '<Radio> part must be rendered inside <Radio>.'
    );
  });
});

describe('ToggleSwitch', () => {
  it('renders switch role across sizes and throws on orphan label', () => {
    for (const size of TOGGLE_SWITCH_SIZES) {
      const html = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <ToggleSwitch size={size} checked>
            <ToggleSwitchLabel>Notifications</ToggleSwitchLabel>
          </ToggleSwitch>
        </ThemeProvider>
      );
      expect(html).toContain('data-role="switch"');
      expect(html).toContain('data-checked="true"');
      expect(html).toContain('Notifications');
    }

    expect(() => renderToStaticMarkup(<ToggleSwitchLabel>Orphan</ToggleSwitchLabel>)).toThrow(
      '<ToggleSwitch> part must be rendered inside <ToggleSwitch>.'
    );
  });
});

describe('Select', () => {
  it('renders trigger, placeholder/value, bottom-sheet content, items, and throws on orphan parts', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const html = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Select value="Qualified">
            <SelectTrigger>
              <SelectValue placeholder="Stage" />
              <SelectIcon as={MockIcon} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Lead">
                <SelectItemText>Lead</SelectItemText>
              </SelectItem>
              <SelectItem value="Qualified">
                <SelectItemText>Qualified</SelectItemText>
              </SelectItem>
            </SelectContent>
          </Select>
        </ThemeProvider>
      );

      expect(html).toContain('data-role="button"');
      expect(html).toContain('data-expanded="false"');
      expect(html).toContain('data-bottom-sheet-modal=""');
      expect(html).toContain('data-role="menuitem"');
      expect(html).toContain('data-selected="true"');
      expect(html).toContain(tokens.colors.listSelected);
      expect(html).toContain(tokens.colors.ink);
      expect(html).toContain('Qualified');
    }

    const placeholderHtml = renderToStaticMarkup(
      <ThemeProvider theme="light">
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Pick a stage" />
            <SelectIcon as={MockIcon} />
          </SelectTrigger>
        </Select>
      </ThemeProvider>
    );
    expect(placeholderHtml).toContain('Pick a stage');

    expect(() => renderToStaticMarkup(<SelectValue />)).toThrow(
      '<Select> part must be rendered inside <Select>.'
    );
    expect(() => renderToStaticMarkup(<SelectItemText>Orphan</SelectItemText>)).toThrow(
      '<SelectItem> part must be rendered inside <SelectItem>.'
    );
  });
});

describe('Tabs', () => {
  it('renders active tab state, only mounts active TabsPanel, and throws on orphan parts', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Tabs value="all">
          <TabsList>
            <TabsTab value="all">
              <TabsTabIcon as={MockIcon} />
              <TabsTabText>All</TabsTabText>
            </TabsTab>
            <TabsTab value="open">
              <TabsTabText>Open</TabsTabText>
            </TabsTab>
          </TabsList>
          <TabsPanel value="all">All panel content</TabsPanel>
          <TabsPanel value="open">Open panel content</TabsPanel>
        </Tabs>
      </ThemeProvider>
    );

    expect(html).toContain('data-role="tablist"');
    expect(html).toContain('data-role="tab"');
    expect(html).toContain('data-selected="true"');
    expect(html).toContain('data-selected="false"');
    expect(html).toContain(`data-color="${dark.colors.ink}"`);
    expect(html).toContain('All panel content');
    expect(html).not.toContain('Open panel content');

    expect(() => renderToStaticMarkup(<TabsTabText>Orphan</TabsTabText>)).toThrow(
      '<TabsTab> part must be rendered inside <TabsTab>.'
    );
    expect(() => renderToStaticMarkup(<TabsTabIcon as={MockIcon} />)).toThrow(
      '<TabsTab> part must be rendered inside <TabsTab>.'
    );
    expect(() => renderToStaticMarkup(<TabsPanel value="all">Orphan</TabsPanel>)).toThrow(
      '<Tabs> part must be rendered inside <Tabs>.'
    );
  });
});
