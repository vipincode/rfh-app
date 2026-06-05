# First Step

Lets log the useForm hooks

```tsx
const { register } = useForm();

console.log(register());
```

What this show in log:
<img src="./step-1-log.png" width="600" />

### Lets log the register method

```tsx
console.log(register("CustomerName"));
```

Output in console:
<img src="./register-log.png" width="600" />

- This return an object with property and method,

`name` - This is the field identifier. React Hook Form uses this key to store the value.

**When user types:** Vipin

**Form state becomes:**

```json
{
  "CustomerName": "Vipin"
}
```

Without name, RHF wouldn't know which field is being updated.

`onBlur` - This function runs whenever the input value changes.

```tsx
<input onChange={(e) => console.log(e.target.value)} />
```

**React Hook Form's onChange does extra work:**

- Reads input value
- Updates internal form state
- Runs validation (if configured)
- Marks field as dirty

Internally conceptually:

```ts
function onChange(event) {
  formValues.CustomerName = event.target.value;
}
```

`onChange` - Runs when input loses focus.

**Example:**

- Click input
- Type something
- Click outside

### onBlur fires.

**React Hook Form uses it for:**

- Marking field as touched
- Triggering validation (mode: "onBlur")

Example

```tsx
const {
  register,
  formState: { touchedFields },
} = useForm();

<Input {...register("name")} />;
```

**After leaving field:**

```json
touchedFields = {
  name: true
}
```

Useful for:

- Show error only after user exits input

`ref` - ref: (ref) => {}
This is the most confusing one.
React Hook Form uses ref to get access to the actual DOM element.
Example DOM:

```tsx
<input />
```

React internally gives: `inputElement`
RHF stores reference: `fields.CustomerName.element = inputElement`
Why? Because RHF needs to:

### Read value

`input.value`

### Focus field

`input.focus()`

Example:
`setFocus("CustomerName");`

RHF uses stored ref:
`ref.current.focus();`

## Lets log output

- So we can use the property like this to access input field value,

```tsx
<Input
  type="text"
  name={customControl.name}
  ref={customControl.ref}
  onChange={customControl.onChange}
  onBlur={customControl.onBlur}
/>
```

- Or we can directly destructure the `register` method inside input field like this.

```tsx
<Input type="text" {...register("CustomerName")} />
```
