import type { Meta, StoryObj } from '@storybook/react-native';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ButtonText } from '@base-ds/native/components/Button';
import { Checkbox, CheckboxIndicator, CheckboxLabel } from '@base-ds/native/components/Checkbox';
import {
  Field,
  FieldError,
  FieldErrorIcon,
  FieldErrorText,
  FieldHelper,
  FieldLabel,
} from '@base-ds/native/components/Field';
import { Icons } from '@base-ds/native/components/Icons';
import { Input, InputField, InputIcon } from '@base-ds/native/components/Input';
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@base-ds/native/components/Select';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Field

Generic form-field wrapper that owns \`invalid\`, \`disabled\`, \`readOnly\`, and \`required\` state for any nested control (\`Input\`, \`InputGroup\`, \`Select\`, \`Checkbox\`, \`RadioGroup\`, \`ToggleSwitch\`) and works with React Hook Form, Formik, and TanStack Form via standard props and render-prop children.

\`\`\`tsx
<Field invalid={!!errors.email}>
  <FieldLabel>Email</FieldLabel>
  <Input>
    <InputIcon as={Icons.Mail} />
    <InputField value={email} onChangeText={setEmail} keyboardType="email-address" />
  </Input>
  <FieldError>
    <FieldErrorIcon />
    <FieldErrorText>{errors.email}</FieldErrorText>
  </FieldError>
</Field>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Field\` | provides \`invalid\`, \`disabled\`, \`readOnly\`, \`required\`, \`hasError\` | \`invalid\`, \`disabled\`, \`readOnly\`, \`required\`, render-prop \`children\` |
| \`FieldLabel\` | \`invalid\`, \`disabled\` | \`TextProps\` |
| \`FieldHelper\` | \`disabled\` | \`TextProps\` |
| \`FieldError\` | \`invalid\`, \`registerError\` | \`errors\`, \`forceMount\`, render-prop \`children\` |
| \`FieldErrorIcon\` | \`FieldError\` | \`as\` (default \`Icons.CircleExclamationPoint\`), \`size\`, \`color\` |
| \`FieldErrorText\` | \`FieldError\` | \`TextProps\` |
`;

/**
 * Generic form-field wrapper connecting labels, helper copy, validation
 * errors, and any nested form control (`Input`, `Select`, `Checkbox`,
 * `RadioGroup`, `ToggleSwitch`). Supports render-prop children for form
 * libraries such as React Hook Form and Formik.
 */
const meta = {
  title: 'Forms/Field',
  component: Field,
  args: {
    invalid: false,
    disabled: false,
    readOnly: false,
    required: false,
  },
  argTypes: {
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [email, setEmail] = useState('');
    return (
      <Field {...args}>
        <FieldLabel>Email</FieldLabel>
        <Input>
          <InputIcon as={Icons.Mail} />
          <InputField
            value={email}
            onChangeText={setEmail}
            placeholder="asha@acme.dev"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Input>
        <FieldHelper>Used for workspace notifications.</FieldHelper>
        {args.invalid ? (
          <FieldError>
            <FieldErrorIcon />
            <FieldErrorText>Enter a valid email address.</FieldErrorText>
          </FieldError>
        ) : null}
      </Field>
    );
  },
};

export const WithHelperAndError: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [name, setName] = useState('Asha');
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        <Field>
          <FieldLabel>Lead owner</FieldLabel>
          <Input>
            <InputIcon as={Icons.User} />
            <InputField value={name} onChangeText={setName} placeholder="Full name" />
          </Input>
          <FieldHelper>Assigned automatically to new inbound leads.</FieldHelper>
        </Field>

        <Field>
          <FieldLabel>Work email</FieldLabel>
          <Input>
            <InputIcon as={Icons.Mail} />
            <InputField defaultValue="not-an-email" keyboardType="email-address" />
          </Input>
          <FieldError>
            <FieldErrorIcon />
            <FieldErrorText>
              Enter a valid email address (FieldError auto-registers).
            </FieldErrorText>
          </FieldError>
        </Field>
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        <Field disabled>
          <FieldLabel>Account email (disabled)</FieldLabel>
          <Input>
            <InputIcon as={Icons.Mail} />
            <InputField value="you@example.com" />
          </Input>
          <FieldHelper>Managed by your workspace administrator.</FieldHelper>
        </Field>

        <Field readOnly>
          <FieldLabel>Workspace slug (readOnly)</FieldLabel>
          <Input>
            <InputField value="acme-corp" />
          </Input>
        </Field>
      </View>
    );
  },
};

export const RenderPropAndFormAdapter: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [email, setEmail] = useState('');
    const [stage, setStage] = useState<string | undefined>(undefined);
    const [agree, setAgree] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const emailRef = useRef(null);

    // Mirrors React Hook Form `<Controller render={({ field, fieldState }) => ...} />`
    const emailField = {
      value: email,
      onChange: setEmail,
      onBlur: () => setSubmitted(true),
      ref: emailRef,
    };
    const emailError =
      submitted && !email.includes('@') ? { message: 'Include @ in your email.' } : undefined;
    const stageError = submitted && !stage ? { message: 'Pick a pipeline stage.' } : undefined;

    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        <Field invalid={Boolean(emailError)}>
          {({ invalid }) => (
            <>
              <FieldLabel>Contact email ({invalid ? 'invalid' : 'ready'})</FieldLabel>
              <Input>
                <InputIcon as={Icons.Mail} />
                <InputField
                  ref={emailField.ref}
                  value={emailField.value}
                  onChangeText={emailField.onChange}
                  onBlur={emailField.onBlur}
                  placeholder="name@company.com"
                  keyboardType="email-address"
                />
              </Input>
              <FieldError errors={[emailError]} />
            </>
          )}
        </Field>

        <Field invalid={Boolean(stageError)}>
          <FieldLabel>Pipeline stage</FieldLabel>
          <Select value={stage} onValueChange={setStage}>
            <SelectTrigger>
              <SelectValue placeholder="Choose stage" />
              <SelectIcon as={Icons.ChevronDown} />
            </SelectTrigger>
            <SelectContent>
              {(['Qualified', 'Proposal', 'Negotiation'] as const).map((item) => (
                <SelectItem key={item} value={item}>
                  <SelectItemText>{item}</SelectItemText>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[stageError]} />
        </Field>

        <Field invalid={submitted && !agree}>
          <Checkbox checked={agree} onCheckedChange={setAgree}>
            <CheckboxIndicator />
            <CheckboxLabel>Confirm terms</CheckboxLabel>
          </Checkbox>
          <FieldError>
            <FieldErrorText>{submitted && !agree ? 'Required to continue.' : null}</FieldErrorText>
          </FieldError>
        </Field>

        <View style={styles.actions}>
          <Button variant="cta" onPress={() => setSubmitted(true)}>
            <ButtonText>Validate form</ButtonText>
          </Button>
          <Text variant="caption" tone="ink-subtle">
            Focus an input near the bottom to verify keyboard avoidance.
          </Text>
        </View>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  actions: { gap: 8 },
});
