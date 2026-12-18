import { Form, Select } from "antd";

const DEFAULT_POSITIONS = [
  "UI/UX Designer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Product Manager",
  "QA Engineer",
  "DevOps Engineer",
  "Data Analyst",
].map((p) => ({ label: p, value: p }));

const DEFAULT_EXPERIENCE = [
  { label: "Fresher (0 – 1 years)", value: "0-1" },
  { label: "1 – 3 years", value: "1-3" },
  { label: "3 – 5 years", value: "3-5" },
  { label: "5 – 8 years", value: "5-8" },
  { label: "8+ years", value: "8+" },
];

/* Shared pill styling for antd Select (the `!` beats antd's cssinjs specificity) */
const selectClass = `
  w-full
  [&_.ant-select-selector]:!rounded-full
  [&_.ant-select-selector]:!px-4
  [&_.ant-select-selector]:sm:!px-5
  [&_.ant-select-selector]:!border-gray-200
  [&_.ant-select-selection-placeholder]:!text-gray-400
  [&_.ant-select-selection-placeholder]:!text-xs
  [&_.ant-select-selection-placeholder]:sm:!text-sm
  [&_.ant-select-selection-item]:!text-sm
  [&_.ant-select-arrow]:!text-gray-800
  [&_.ant-select-arrow]:!end-4
  [&_.ant-select-arrow]:sm:!end-5
`;

const labelClass = "text-sm font-medium text-gray-900";

function SectionCard({ children }) {
  return (
    <div className="w-[full] rounded-xl bg-white px-4 py-5 shadow-sm sm:px-6 sm:py-6">
      {children}
    </div>
  );
}

/**
 * PositionForm
 * @param {object}   props
 * @param {object}   [props.form]               antd form instance (Form.useForm()) if the parent needs control
 * @param {object}   [props.initialValues]      e.g. { position: "UI/UX Designer", experience: "1-3" }
 * @param {Function} [props.onValuesChange]     (changedValues, allValues) => void
 * @param {Function} [props.onFinish]           called with values when the form is submitted
 * @param {Array}    [props.positionOptions]    [{ label, value }]
 * @param {Array}    [props.experienceOptions]  [{ label, value }]
 * @param {string}   [props.className]          extra classes for the root
 */
export default function PositionForm({
  form,
  initialValues,
  onValuesChange,
  onFinish,
  positionOptions = DEFAULT_POSITIONS,
  experienceOptions = DEFAULT_EXPERIENCE,
  className = "",
}) {
  return (
    <div className="mx-auto w-[95%] px-4 pb-8 pt-5 sm:px-6 md:w-[80%] lg:w-[65%]">
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={initialValues}
        onValuesChange={onValuesChange}
        onFinish={onFinish}
        className={` ${className}`}
      >
        {/* Position */}
        <section className="mb-8 sm:mb-10">
          <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Add name to your Position
          </h2>
          <p className="mb-4 mt-2 max-w-2xl text-xs leading-relaxed text-gray-800 sm:text-sm">
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry. Lorem Ipsum has been the industry's standard dummy text
            ever since
          </p>

          <SectionCard>
            <Form.Item
              name="position"
              label={<span className={labelClass}>Name of Position</span>}
              rules={[{ required: true, message: "Please select a position" }]}
              className="!mb-0"
            >
              <Select
                size="large"
                showSearch
                allowClear
                placeholder="Ex: UI/UX Designer"
                options={positionOptions}
                optionFilterProp="label"
                className={selectClass}
                getPopupContainer={(node) => node.parentNode}
              />
            </Form.Item>
          </SectionCard>
        </section>

        {/* Experience */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 sm:text-xl">
            Experience
          </h2>

          <SectionCard>
            <Form.Item
              name="experience"
              label={<span className={labelClass}>Year of Experience</span>}
              rules={[
                {
                  required: true,
                  message: "Please select your experience level",
                },
              ]}
              className="!mb-0"
            >
              <Select
                size="large"
                placeholder="Select your experience level"
                options={experienceOptions}
                className={selectClass}
                getPopupContainer={(node) => node.parentNode}
              />
            </Form.Item>
          </SectionCard>
        </section>
      </Form>
    </div>
  );
}
