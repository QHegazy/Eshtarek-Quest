/**
 * Utility functions for consistent form styling across the application
 */

interface FormFieldStyleOptions {
  hasError?: boolean;
  hasValue?: boolean;
  isDisabled?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "search";
}

/**
 * Generate consistent className for input fields
 */
export function getInputClassName(options: FormFieldStyleOptions = {}): string {
  const {
    hasError = false,
    hasValue = false,
    isDisabled = false,
    size = "md",
    variant = "default",
  } = options;

  const baseClasses = [
    "w-full",
    "border",
    "rounded-lg",
    "focus:outline-none",
    "focus:ring-2",
    "focus:ring-blue-500",
    "focus:border-blue-500",
    "transition-all",
    "duration-200",
  ];

  // Size variants
  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3",
    lg: "px-5 py-4 text-lg",
  };

  // State-based styling
  let stateClasses: string;
  if (hasError) {
    stateClasses = "border-red-300 bg-red-50 text-red-900";
  } else if (hasValue) {
    stateClasses = "bg-blue-100 border-blue-400 text-gray-900";
  } else {
    stateClasses = "bg-gray-50 hover:bg-white border-gray-300";
  }

  // Disabled state
  if (isDisabled) {
    stateClasses += " opacity-50 cursor-not-allowed";
  }

  // Variant-specific classes
  const variantClasses = {
    default: "",
    search: "text-right",
  };

  return [
    ...baseClasses,
    sizeClasses[size],
    stateClasses,
    variantClasses[variant],
  ].join(" ");
}

/**
 * Generate consistent className for select fields
 */
export function getSelectClassName(
  options: FormFieldStyleOptions = {}
): string {
  // Select fields use the same styling as input fields
  return getInputClassName(options);
}

/**
 * Generate consistent className for textarea fields
 */
export function getTextareaClassName(
  options: FormFieldStyleOptions = {}
): string {
  // Textarea fields use the same styling as input fields
  return getInputClassName(options);
}

/**
 * Generate consistent className for checkbox fields
 */
export function getCheckboxClassName(
  options: { hasError?: boolean; isDisabled?: boolean } = {}
): string {
  const { hasError = false, isDisabled = false } = options;

  const baseClasses = [
    "w-4",
    "h-4",
    "text-blue-600",
    "border-gray-300",
    "rounded",
    "focus:ring-blue-500",
    "focus:ring-2",
  ];

  if (hasError) {
    baseClasses.push("border-red-300");
  }

  if (isDisabled) {
    baseClasses.push("opacity-50", "cursor-not-allowed");
  }

  return baseClasses.join(" ");
}

/**
 * Generate consistent className for form labels
 */
export function getLabelClassName(
  options: { required?: boolean; hasError?: boolean } = {}
): string {
  const { required = false, hasError = false } = options;

  const baseClasses = ["block", "text-sm", "font-semibold", "mb-2"];

  if (hasError) {
    baseClasses.push("text-red-700");
  } else {
    baseClasses.push("text-gray-700");
  }

  return baseClasses.join(" ");
}

/**
 * Generate consistent className for error messages
 */
export function getErrorClassName(): string {
  return "mt-1 text-sm text-red-600";
}

/**
 * Generate consistent className for form buttons
 */
export function getButtonClassName(
  variant: "primary" | "secondary" | "danger" = "primary"
): string {
  const baseClasses = [
    "px-4",
    "py-2",
    "rounded-lg",
    "font-medium",
    "transition-all",
    "duration-200",
    "focus:outline-none",
    "focus:ring-2",
    "focus:ring-offset-2",
    "disabled:opacity-50",
    "disabled:cursor-not-allowed",
  ];

  const variantClasses = {
    primary: [
      "bg-gradient-to-r",
      "from-blue-600",
      "to-blue-700",
      "text-white",
      "hover:from-blue-700",
      "hover:to-blue-800",
      "focus:ring-blue-500",
      "transform",
      "hover:-translate-y-0.5",
      "hover:shadow-lg",
    ],
    secondary: [
      "bg-gray-100",
      "hover:bg-gray-200",
      "text-gray-700",
      "focus:ring-gray-500",
    ],
    danger: [
      "bg-red-100",
      "hover:bg-red-200",
      "text-red-700",
      "focus:ring-red-500",
    ],
  };

  return [...baseClasses, ...variantClasses[variant]].join(" ");
}
