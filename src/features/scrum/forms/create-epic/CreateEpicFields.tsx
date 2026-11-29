import { useTranslation } from "react-i18next";
import { MarkdownEditor } from "@/components/common";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { CreateEpicForm } from "./createEpic.form";

type CreateEpicFieldsProps = {
  form: CreateEpicForm;
};

export const CreateEpicFields = ({ form }: CreateEpicFieldsProps) => {
  const { t } = useTranslation();

  return (
    <div className="px-6 py-5">
      <form.Field
        name="name"
        children={(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;

          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel htmlFor={field.name} className="sr-only">
                {t("epic.create.nameLabel")}
              </FieldLabel>

              <input
                id={field.name}
                name={field.name}
                type="text"
                maxLength={128}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
                placeholder={t("epic.create.namePlaceholder")}
                aria-label={t("epic.create.nameLabel")}
                className="w-full bg-transparent text-lg font-semibold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/60"
              />

              {isInvalid && (
                <FieldError
                  errors={field.state.meta.errors}
                  className="text-xs"
                />
              )}
            </Field>
          );
        }}
      />

      <form.Field
        name="description"
        children={(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;

          return (
            <Field data-invalid={isInvalid} className="mt-3">
              <FieldLabel htmlFor={field.name} className="sr-only">
                {t("epic.create.descriptionLabel")}
              </FieldLabel>

              <MarkdownEditor
                id={field.name}
                value={field.state.value}
                onChange={(value) => field.handleChange(value)}
                onBlur={field.handleBlur}
                placeholder={t("epic.create.descriptionPlaceholder")}
                ariaLabel={t("epic.create.descriptionLabel")}
                className="min-h-[84px] max-h-40 w-full overflow-y-auto bg-transparent pr-1 text-sm leading-relaxed text-foreground-subtle"
                editorClassName="min-h-[84px]"
              />

              {isInvalid && (
                <FieldError
                  errors={field.state.meta.errors}
                  className="text-xs"
                />
              )}
            </Field>
          );
        }}
      />
    </div>
  );
};
