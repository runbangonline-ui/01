"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

interface LoginField {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
}

interface LoginOption {
  key: string;
  label: string;
  description: string;
  actionLabel: string;
  fields?: LoginField[];
  note?: string;
}

interface AccountLoginPanelProps {
  options: LoginOption[];
  rememberLabel: string;
  forgotLabel: string;
  validation: {
    required: string;
    email: string;
    password: string;
  };
}
type FieldValues = Record<string, Record<string, string>>;
type FieldErrors = Record<string, Record<string, string>>;
type FieldTouched = Record<string, Record<string, boolean>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AccountLoginPanel({ options, rememberLabel, forgotLabel, validation }: AccountLoginPanelProps) {
  const firstKey = useMemo(() => options[0]?.key ?? "", [options]);
  const [activeKey, setActiveKey] = useState<string>(firstKey);
  const [values, setValues] = useState<FieldValues>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<FieldTouched>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const activeOption = useMemo(() => options.find((option) => option.key === activeKey) ?? options[0], [activeKey, options]);

  useEffect(() => {
    const preparedValues: FieldValues = {};
    const preparedErrors: FieldErrors = {};
    const preparedTouched: FieldTouched = {};

    options.forEach((option) => {
      preparedValues[option.key] = {};
      preparedErrors[option.key] = {};
      preparedTouched[option.key] = {};

      option.fields?.forEach((field) => {
        preparedValues[option.key][field.name] = "";
        preparedErrors[option.key][field.name] = "";
        preparedTouched[option.key][field.name] = false;
      });
    });

    setValues(preparedValues);
    setErrors(preparedErrors);
    setTouched(preparedTouched);
  }, [options]);

  const validateField = (field: LoginField, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return validation.required;

    if (field.type === "email" && !emailPattern.test(trimmed)) {
      return validation.email;
    }

    if (field.type === "password" && trimmed.length < 8) {
      return validation.password;
    }

    return "";
  };

  const validateOptionFields = (option: LoginOption, optionValues: Record<string, string>) => {
    const optionErrors: Record<string, string> = {};
    option.fields?.forEach((field) => {
      optionErrors[field.name] = validateField(field, optionValues?.[field.name] ?? "");
    });
    return optionErrors;
  };

  const updateFieldValue = (optionKey: string, field: LoginField, nextValue: string) => {
    setValues((prev) => ({
      ...prev,
      [optionKey]: {
        ...(prev[optionKey] ?? {}),
        [field.name]: nextValue,
      },
    }));

    if (submitAttempted || touched[optionKey]?.[field.name]) {
      const message = validateField(field, nextValue);
      setErrors((prev) => ({
        ...prev,
        [optionKey]: {
          ...(prev[optionKey] ?? {}),
          [field.name]: message,
        },
      }));
    }
  };

  const handleBlur = (optionKey: string, field: LoginField, event: FocusEvent<HTMLInputElement>) => {
    const currentValue = event.target.value;
    setTouched((prev) => ({
      ...prev,
      [optionKey]: {
        ...(prev[optionKey] ?? {}),
        [field.name]: true,
      },
    }));

    const message = validateField(field, currentValue);
    setErrors((prev) => ({
      ...prev,
      [optionKey]: {
        ...(prev[optionKey] ?? {}),
        [field.name]: message,
      },
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeOption?.fields?.length) return;

    setSubmitAttempted(true);
    const optionValues = values[activeOption.key] ?? {};
    const optionErrors = validateOptionFields(activeOption, optionValues);
    setErrors((prev) => ({
      ...prev,
      [activeOption.key]: optionErrors,
    }));
    setTouched((prev) => ({
      ...prev,
      [activeOption.key]: Object.keys(optionErrors).reduce(
        (acc, name) => ({
          ...acc,
          [name]: true,
        }),
        { ...(prev[activeOption.key] ?? {}) },
      ),
    }));

    const hasErrors = Object.values(optionErrors).some(Boolean);
    if (!hasErrors) {
      // EN: Placeholder success hook for future submission pipeline.
      // ZH: 预留提交成功的钩子，便于未来接入真实登录接口。
      console.info("account_login_valid", { option: activeOption.key });
    }
  };

  if (!options.length || !activeOption) {
    return null;
  }

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <div className="grid grid-cols-1 bg-slate-50 text-sm font-medium text-slate-700 sm:grid-cols-3">
        {options.map((option) => {
          const isActive = option.key === activeOption.key;
          return (
            <button
              key={option.key}
              type="button"
              onClick={() => setActiveKey(option.key)}
              className={`flex items-center justify-center border-b border-slate-200 px-3 py-3 transition hover:bg-white sm:border-b-0 sm:border-r last:border-r-0 ${
                isActive ? "bg-white text-blue-700 shadow-inner" : ""
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <form className="space-y-4 bg-white p-5" onSubmit={handleSubmit} noValidate>
        <p className="text-sm text-slate-600">{activeOption.description}</p>

        {activeOption.fields?.map((field) => (
          <label key={field.label} className="block space-y-1 text-sm text-slate-700">
            <span className="font-medium">{field.label}</span>
            <Input
              name={field.name}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              value={values[activeOption.key]?.[field.name] ?? ""}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                updateFieldValue(activeOption.key, field, event.target.value)
              }
              onBlur={(event) => handleBlur(activeOption.key, field, event)}
              aria-invalid={Boolean(errors[activeOption.key]?.[field.name])}
            />
            {errors[activeOption.key]?.[field.name] ? (
              <span className="text-xs text-red-600">{errors[activeOption.key][field.name]}</span>
            ) : null}
          </label>
        ))}

        {activeOption.fields?.length ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <span>{rememberLabel}</span>
            </label>
            <button type="button" className="text-blue-600 hover:underline">
              {forgotLabel}
            </button>
          </div>
        ) : null}

        <Button className="w-full" type="submit">
          {activeOption.actionLabel}
        </Button>

        {activeOption.note ? <p className="text-xs text-slate-500">{activeOption.note}</p> : null}
      </form>
    </div>
  );
}
