
function AuthInput({
  id,
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  required = true,
  minLength,
}) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>

      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
      />
    </div>
  );
}

export default AuthInput;
