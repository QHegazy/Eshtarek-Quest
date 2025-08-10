import React from "react";
import {
  getInputClassName,
  getSelectClassName,
  getTextareaClassName,
  getLabelClassName,
  getErrorClassName,
} from "~/utils/formStyles";

interface BaseFieldProps {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
}

interface InputFieldProps extends BaseFieldProps {
  type?: "text" | "email" | "password" | "number";
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  dir?: "ltr" | "rtl";
}

interface SelectFieldProps extends BaseFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Array<{ value: string; label: string }>;
}

interface TextareaFieldProps extends BaseFieldProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  rows?: number;
  dir?: "ltr" | "rtl";
}

export function InputField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  error,
  disabled = false,
  placeholder,
  min,
  max,
  dir = "rtl",
  className = "",
}: InputFieldProps) {
  const hasValue = Boolean(value && value.toString().trim());

  return (
    <div className={className}>
      <label
        htmlFor={name}
        className={getLabelClassName({ required, hasError: !!error })}
      >
        {label} {required && "*"}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        placeholder={placeholder}
        disabled={disabled}
        dir={dir}
        className={getInputClassName({
          hasError: !!error,
          hasValue,
          isDisabled: disabled,
          variant: dir === "rtl" ? "search" : "default",
        })}
      />
      {error && <p className={getErrorClassName()}>{error}</p>}
    </div>
  );
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  error,
  disabled = false,
  className = "",
}: SelectFieldProps) {
  const hasValue = Boolean(value);

  return (
    <div className={className}>
      <label
        htmlFor={name}
        className={getLabelClassName({ required, hasError: !!error })}
      >
        {label} {required && "*"}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={getSelectClassName({
          hasError: !!error,
          hasValue,
          isDisabled: disabled,
        })}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className={getErrorClassName()}>{error}</p>}
    </div>
  );
}

export function TextareaField({
  label,
  name,
  value,
  onChange,
  required = false,
  error,
  disabled = false,
  placeholder,
  rows = 3,
  dir = "rtl",
  className = "",
}: TextareaFieldProps) {
  const hasValue = Boolean(value && value.toString().trim());

  return (
    <div className={className}>
      <label
        htmlFor={name}
        className={getLabelClassName({ required, hasError: !!error })}
      >
        {label} {required && "*"}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        dir={dir}
        className={getTextareaClassName({
          hasError: !!error,
          hasValue,
          isDisabled: disabled,
          variant: dir === "rtl" ? "search" : "default",
        })}
      />
      {error && <p className={getErrorClassName()}>{error}</p>}
    </div>
  );
}
