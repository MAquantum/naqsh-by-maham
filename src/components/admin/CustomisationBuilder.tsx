
"use client";

import { useState } from "react";

export interface CustomisationField {
  id?: string;
  name: string;
  type:
    | "text"
    | "textarea"
    | "select"
    | "radio"
    | "checkbox"
    | "date"
    | "file";
  required: boolean;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  accept?: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const fieldTypes: { value: CustomisationField["type"]; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Radio buttons" },
  { value: "checkbox", label: "Checkboxes" },
  { value: "date", label: "Date" },
  { value: "file", label: "File upload" },
];

export default function CustomisationBuilder({
  value,
  onChange,
}: Props) {
  const [error, setError] = useState("");

  let fields: CustomisationField[] = [];

  try {
    const parsed = JSON.parse(value || "[]");
    if (Array.isArray(parsed)) fields = parsed;
  } catch {
    // Invalid existing data will be reported below.
  }

  function saveFields(updated: CustomisationField[]) {
    onChange(JSON.stringify(updated));
    setError("");
  }

  function addField() {
    const newField: CustomisationField = {
      id: crypto.randomUUID(),
      name: "",
      type: "text",
      required: false,
      placeholder: "",
      helpText: "",
    };

    saveFields([...fields, newField]);
  }

  function updateField(
    index: number,
    updates: Partial<CustomisationField>
  ) {
    saveFields(
      fields.map((field, i) =>
        i === index ? { ...field, ...updates } : field
      )
    );
  }

  function removeField(index: number) {
    saveFields(fields.filter((_, i) => i !== index));
  }

  function moveField(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;

    const updated = [...fields];
    [updated[index], updated[target]] = [
      updated[target],
      updated[index],
    ];

    saveFields(updated);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-medium text-[#514438]">
            Product customisation fields
          </h3>
          <p className="text-xs text-[#8A7968] mt-1">
            Add the information customers must provide when ordering.
          </p>
        </div>

        <button
          type="button"
          onClick={addField}
          className="bg-[#514438] text-white px-4 py-2 rounded-lg text-sm"
        >
          + Add field
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {fields.length === 0 && (
        <div className="border border-dashed border-[#D8C7B5] rounded-xl p-8 text-center">
          <p className="text-sm text-[#8A7968]">
            No customisation fields added yet.
          </p>
          <p className="text-xs text-[#A68B70] mt-1">
            Add a field to let customers personalise this product.
          </p>
        </div>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id || index}
          className="border border-[#E8D9C8] rounded-xl p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#514438]">
              Field {index + 1}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => moveField(index, -1)}
                className="text-sm text-[#8A7968] disabled:opacity-30"
              >
                ↑
              </button>

              <button
                type="button"
                disabled={index === fields.length - 1}
                onClick={() => moveField(index, 1)}
                className="text-sm text-[#8A7968] disabled:opacity-30"
              >
                ↓
              </button>

              <button
                type="button"
                onClick={() => removeField(index)}
                className="text-sm text-red-600"
              >
                Remove
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs text-[#514438] space-y-1">
              Field name
              <input
                value={field.name}
                onChange={(e) =>
                  updateField(index, { name: e.target.value })
                }
                placeholder="e.g. Name to print"
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm"
              />
            </label>

            <label className="text-xs text-[#514438] space-y-1">
              Field type
              <select
                value={field.type}
                onChange={(e) =>
                  updateField(index, {
                    type: e.target.value as CustomisationField["type"],
                    options: ["select", "radio", "checkbox"].includes(
                      e.target.value
                    )
                      ? field.options?.length
                        ? field.options
                        : [""]
                      : undefined,
                  })
                }
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm bg-white"
              >
                {fieldTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-[#514438] space-y-1">
              Placeholder
              <input
                value={field.placeholder || ""}
                onChange={(e) =>
                  updateField(index, { placeholder: e.target.value })
                }
                placeholder="e.g. Enter your name"
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm"
              />
            </label>

            <label className="text-xs text-[#514438] space-y-1">
              Help text
              <input
                value={field.helpText || ""}
                onChange={(e) =>
                  updateField(index, { helpText: e.target.value })
                }
                placeholder="Additional instructions"
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm"
              />
            </label>
          </div>

          {["select", "radio", "checkbox"].includes(field.type) && (
            <label className="block text-xs text-[#514438] space-y-2">
              Options (one per line)
              <textarea
                rows={3}
                value={(field.options || []).join("\n")}
                onChange={(e) =>
                  updateField(index, {
                    options: e.target.value.split("\n"),
                  })
                }
                placeholder={"Option 1\nOption 2\nOption 3"}
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm"
              />
            </label>
          )}

          {field.type === "file" && (
            <label className="block text-xs text-[#514438] space-y-1">
              Accepted file types
              <input
                value={field.accept || ""}
                onChange={(e) =>
                  updateField(index, { accept: e.target.value })
                }
                placeholder="image/*,.pdf"
                className="w-full border border-[#E8D9C8] rounded-lg p-2.5 text-sm"
              />
              <span className="text-[#8A7968]">
                File upload functionality will be connected separately.
              </span>
            </label>
          )}

          <label className="flex items-center gap-2 text-sm text-[#514438]">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) =>
                updateField(index, { required: e.target.checked })
              }
            />
            Required field
          </label>

          <div className="bg-[#F5EFE6] rounded-lg p-3 space-y-2">
            <p className="text-xs font-medium text-[#514438]">
              Live preview
            </p>

            <p className="text-sm text-[#514438]">
              {field.name || "Untitled field"}
              {field.required && (
                <span className="text-red-600"> *</span>
              )}
            </p>

            {field.type === "textarea" ? (
              <textarea
                disabled
                placeholder={field.placeholder || "Customer response"}
                className="w-full border border-[#E8D9C8] rounded-lg p-2 text-sm bg-white"
              />
            ) : field.type === "select" ? (
              <select
                disabled
                className="w-full border border-[#E8D9C8] rounded-lg p-2 text-sm bg-white"
              >
                <option>Select an option</option>
                {(field.options || []).filter(Boolean).map((option, i) => (
                  <option key={i}>{option}</option>
                ))}
              </select>
            ) : field.type === "radio" || field.type === "checkbox" ? (
              <div className="space-y-2">
                {(field.options || []).filter(Boolean).map((option, i) => (
                  <label key={i} className="flex items-center gap-2 text-sm">
                    <input
                      disabled
                      type={field.type === "radio" ? "radio" : "checkbox"}
                    />
                    {option}
                  </label>
                ))}
              </div>
            ) : (
              <input
                disabled
                type={
                  field.type === "date"
                    ? "date"
                    : field.type === "file"
                      ? "file"
                      : "text"
                }
                placeholder={field.placeholder || "Customer response"}
                accept={field.type === "file" ? field.accept : undefined}
                className="w-full border border-[#E8D9C8] rounded-lg p-2 text-sm bg-white"
              />
            )}

            {field.helpText && (
              <p className="text-xs text-[#8A7968]">
                {field.helpText}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
