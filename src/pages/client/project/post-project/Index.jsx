import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AutoComplete,
  Button,
  ConfigProvider,
  Form,
  Input,
  Select,
  Tag,
} from "antd";
import icons from "../../../../config/Icons.jsx";
import { onlyDigits } from "../../../../utils/helper.js";
import { getDropdowns, getSkills } from "../../../../api/dropdown.api.js";
import Header from "../../../../components/Header.jsx";
import useLoadingStore from "../../../../store/LoadingStore.js";

// ONE height for every input / select in this form
const FIELD_HEIGHT = 42;

const TITLE_MAX = 50;
const DESCRIPTION_MAX = 500;

// TODO: put your real parent ids here (the integer sent in the payload)
const DROPDOWN_CATEGORY = {
  talentRole: "talent_role",
  durationUnit: "duration_unit",
  experienceType: "experience_type",
  priceUnit: "price_unit",
};

// TODO: adjust to the shape of one item in your response
const toOptions = (list = []) =>
  list.map((item) => ({ value: item.id, label: item.value }));

// ---------- small helpers ----------

// Label with an optional icon, red * and an optional counter on the right
const Label = ({ icon, children, counter }) => (
  <span className="flex w-full items-center justify-between gap-2">
    <span className="flex items-center gap-2">
      {icon && <img src={icon} alt="" className="h-4 w-4 object-contain" />}
      <span>
        {children} <span className="text-red-500">*</span>
      </span>
    </span>
    {counter && (
      <span className="text-xs font-normal text-gray-500">{counter}</span>
    )}
  </span>
);

// Skills: a select that adds skills, and the chosen ones shown as removable tags below.
// Form.Item passes value (array of ids) and onChange.
const SkillsPicker = ({ value = [], onChange, options, loading }) => {
  const remaining = options.filter((o) => !value.includes(o.value));

  return (
    <div>
      <Select
        showSearch
        value={null} // always show the placeholder, chosen skills are listed below
        placeholder="Enter and choose your Skills"
        options={remaining}
        optionFilterProp="label"
        loading={loading}
        onSelect={(id) => onChange?.([...value, id])}
      />

      {value.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-white p-3">
          {value.map((id) => (
            <Tag
              key={id}
              closable
              onClose={(e) => {
                e.preventDefault();
                onChange?.(value.filter((v) => v !== id));
              }}
              className="!m-0 !flex !items-center !gap-1 !rounded-full !border-blue-500 !bg-blue-50 !px-3 !py-2 !text-sm !text-blue-500"
            >
              {options.find((o) => o.value === id)?.label}
            </Tag>
          ))}
        </div>
      )}
    </div>
  );
};

const ProjectPost = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const { state } = useLocation();
  const title = Form.useWatch("title", form);
  const description = Form.useWatch("description", form);

  const [options, setOptions] = useState({
    skills: [],
    talentRole: [],
    durationUnit: [],
    experience: [],
    priceType: [],
  });
  const [loading, setLoading] = useState(true);
  const setIsLoading = useLoadingStore((state) => state.setIsLoading);
  const IsLoading = useLoadingStore((state) => state.isLoading);

  // Same API, 6 different parent ids – all fired at the same time
  useEffect(() => {
    const loadOptions = async () => {
      try {
        setIsLoading(true);
        const responses = await Promise.all([
          getSkills(),
          getDropdowns({ category: DROPDOWN_CATEGORY.talentRole }),
          getDropdowns({ category: DROPDOWN_CATEGORY.durationUnit }),
          getDropdowns({ category: DROPDOWN_CATEGORY.experienceType }),
          getDropdowns({ category: DROPDOWN_CATEGORY.priceUnit }),
        ]);

        // TODO: adjust to where the list lives in your response
        const [skills, talentRole, durationUnit, experience, priceType] =
          responses.map((res) => toOptions(res?.data?.data ?? res?.data));

        setOptions({
          skills,
          talentRole,
          durationUnit,
          experience,
          priceType,
        });

        // Set the first price type as the default
        if (priceType.length > 0 && form.getFieldValue("priceType") == null) {
          form.setFieldsValue({
            priceType: priceType[0].value,
          });
        }
        // Set default duration type
        if (
          durationUnit.length > 0 &&
          form.getFieldValue("durationUnit") == null
        ) {
          form.setFieldsValue({
            durationUnit: durationUnit[0].value,
          });
        }
      } catch (err) {
        console.error("Failed to load dropdown options", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadOptions();
  }, []);

  // Go to the preview page, carrying everything the user entered
  const handleFinish = (values) => {
    const labelOf = (list, id) => list.find((o) => o.value === id)?.label;

    navigate("/project-preview", {
      state: {
        ...values,
        // readable names for the preview page (the form itself holds ids)
        labels: {
          skills: values.skills.map((id) => labelOf(options.skills, id)),
          talentRole: labelOf(options.talentRole, values.talentRole),
          durationUnit: labelOf(options.durationUnit, values.durationUnit),
          experience: labelOf(options.experience, values.experience),
          priceType: labelOf(options.priceType, values.priceType),
        },
      },
    });
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#0088FF",
          borderRadius: 999, // pill inputs
          borderRadiusLG: 12,
          borderRadiusSM: 8,
          controlHeight: FIELD_HEIGHT,
          fontSize: 14,
          colorBorder: "#e5e7eb",
          fontFamily: "inherit",
        },
      }}
    >
      <Header purpose="auth" />

      <section className="min-h-[calc(100dvh-3.5rem)] w-full bg-[#f4f4f4] px-4 py-6 sm:min-h-[calc(100dvh-4rem)] sm:px-6">
        <div className="mx-auto w-[95%] sm:w-[90%] md:w[85%]">
          <h1 className="mb-4 text-lg font-semibold text-gray-900 sm:text-2xl">
            Project Post
          </h1>

          <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <Form
              form={form}
              initialValues={state ?? undefined}
              layout="vertical"
              requiredMark={false}
              onFinish={handleFinish}
              scrollToFirstError
              style={{ "--field-h": `${FIELD_HEIGHT}px` }}
              className="[&_.ant-form-item]:!mb-5 [&_.ant-form-item-label]:!pb-1.5 [&_.ant-form-item-label>label]:!h-auto [&_.ant-form-item-label>label]:!w-full [&_.ant-form-item-label>label]:!text-base [&_.ant-form-item-label>label]:!font-medium [&_.ant-form-item-label>label]:!text-gray-900 [&_.ant-form-item-explain-error]:!text-sm [&_.ant-form-item-control-input-content>input]:!h-[var(--field-h)] [&_.ant-input-affix-wrapper]:!h-[var(--field-h)] [&_.ant-select:not(.ant-select-sm)>.ant-select-selector]:!h-[var(--field-h)]"
            >
              {/* Project Title */}
              <Form.Item
                name="title"
                label={
                  <Label counter={`${(title ?? "").length}/${TITLE_MAX}`}>
                    Project Title
                  </Label>
                }
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Enter project title",
                  },
                ]}
              >
                <Input
                  maxLength={TITLE_MAX}
                  placeholder="Enter project title"
                  className="!text-sm"
                />
              </Form.Item>

              {/* Project Description */}
              <Form.Item
                name="description"
                label={
                  <Label
                    counter={`${(description ?? "").length}/${DESCRIPTION_MAX}`}
                  >
                    Project Description
                  </Label>
                }
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Enter project description",
                  },
                ]}
              >
                <Input.TextArea
                  rows={5}
                  maxLength={DESCRIPTION_MAX}
                  placeholder="Describe your project"
                  style={{ borderRadius: 8, resize: "none" }}
                  className="!text-sm !py-3"
                />
              </Form.Item>

              {/* Add Skills */}
              <Form.Item
                name="skills"
                label={<Label>Add Skills</Label>}
                rules={[
                  {
                    required: true,
                    type: "array",
                    min: 1,
                    message: "Select at least one skill",
                  },
                ]}
              >
                <SkillsPicker options={options.skills} loading={IsLoading} />
              </Form.Item>

              {/* Talent Role Position */}
              <Form.Item
                name="talentRole"
                label={
                  <Label icon={icons.DesignationIcon}>
                    Talent Role Position
                  </Label>
                }
                rules={[{ required: true, message: "Select a talent role" }]}
              >
                <Select
                  placeholder="Select talent role"
                  options={options.talentRole}
                  loading={IsLoading}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>

              {/* Duration | Experience */}
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Form.Item
                  label={<Label icon={icons.TimeIcon}>Project Duration</Label>}
                >
                  <div className="flex gap-3">
                    <Form.Item
                      name="duration"
                      normalize={(v) => onlyDigits(v, 4)}
                      rules={[{ required: true, message: "Enter duration" }]}
                      className="!mb-0 min-w-0 flex-1"
                    >
                      <Input
                        inputMode="numeric"
                        placeholder="Duration"
                        className="!text-sm"
                      />
                    </Form.Item>
                    <Form.Item
                      name="durationUnit"
                      rules={[{ required: true, message: "Select unit" }]}
                      className="!mb-0 w-28 shrink-0 sm:w-32"
                    >
                      <Select
                        placeholder="Unit"
                        options={options.durationUnit}
                        loading={IsLoading}
                      />
                    </Form.Item>
                  </div>
                </Form.Item>

                <Form.Item
                  name="experience"
                  label={
                    <Label icon={icons.UserExperienceIcon}>Experience</Label>
                  }
                  rules={[{ required: true, message: "Select experience" }]}
                >
                  <Select
                    placeholder="Select experience"
                    options={options.experience}
                    loading={IsLoading}
                  />
                </Form.Item>
              </div>

              {/* Price | Open Position */}
              <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                <Form.Item label={<Label icon={icons.DollarIcon}>Price</Label>}>
                  <div className="flex gap-3">
                    <Form.Item
                      name="price"
                      normalize={(v) => onlyDigits(v, 10)}
                      rules={[{ required: true, message: "Enter price" }]}
                      className="!mb-0 min-w-0 flex-1"
                    >
                      <Input
                        inputMode="numeric"
                        placeholder="Price"
                        className="!text-sm"
                      />
                    </Form.Item>
                    <Form.Item
                      name="priceType"
                      rules={[{ required: true, message: "Select type" }]}
                      className="!mb-0 w-28 shrink-0 sm:w-32"
                    >
                      <Select
                        placeholder="Type"
                        options={options.priceType}
                        loading={IsLoading}
                      />
                    </Form.Item>
                  </div>
                </Form.Item>

                {/* Typeable field that also suggests the values from the API */}
                <Form.Item
                  name="openPosition"
                  label={<Label icon={icons.PersonsIcon}>Open Position</Label>}
                  normalize={(v) => onlyDigits(String(v ?? ""), 4)}
                  rules={[{ required: true, message: "Enter open positions" }]}
                >
                  <Input placeholder="Open positions" className="!text-sm" />
                </Form.Item>
              </div>

              {/* Actions */}
              <div className="mt-2 flex justify-end gap-3">
                <Button
                  onClick={() => navigate("/")}
                  className="!h-10 !min-w-34 !border-gray-900 !text-sm !font-medium !text-gray-900"
                >
                  Back
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="!h-10 !min-w-34 !text-sm !font-medium"
                >
                  Preview
                </Button>
              </div>
            </Form>
          </div>
        </div>
      </section>
    </ConfigProvider>
  );
};

export default ProjectPost;
