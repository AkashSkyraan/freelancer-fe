import { useEffect, useState } from "react";
import {
  Button,
  ConfigProvider,
  Form,
  Input,
  Select,
  Upload,
  theme,
} from "antd";
import { onlyDigits } from "../../utils/helper.js";
import { getCategory } from "../../api/dropdown.api.js";

// ONE height for every input / select in this form
const FIELD_HEIGHT = 42;
const ABOUT_MAX = 500;
const PHONE_LENGTH = 10;

// TODO: put your real parent ids here (the integer sent in the payload)
const PARENT_IDS = { language: 1, proficiency: 2 };

// TODO: adjust to the shape of one item in your response
const toOptions = (list = []) =>
  list.map((item) => ({ value: item.id, label: item.name }));

// ---------- custom control ----------
// Input + blue "Verify" segment. Border turns red when the field has an error.
const ZipInput = ({ value, onChange, onVerify }) => {
  const { token } = theme.useToken();
  const { status } = Form.Item.useStatus();

  return (
    <div
      style={{ height: token.controlHeight }}
      className={`flex overflow-hidden rounded-full border bg-white transition ${
        status === "error"
          ? "border-red-400"
          : "border-gray-200 focus-within:border-blue-500"
      }`}
    >
      <input
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="Enter Postal code"
        className="min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button
        type="button"
        onClick={onVerify}
        className="shrink-0 cursor-pointer bg-blue-500 px-5 text-xs font-medium text-white transition hover:bg-blue-600"
      >
        Verify
      </button>
    </div>
  );
};

// ---------- icons ----------
const PersonIcon = () => (
  <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
    <circle cx="32" cy="22" r="11" fill="#3B82F6" />
    <path d="M10 56c0-12 10-20 22-20s22 8 22 20" fill="#3B82F6" />
  </svg>
);

const CameraIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="white"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-3 w-3"
    aria-hidden="true"
  >
    <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

const CheckIcon = () => (
  <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-green-500">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
      aria-hidden="true"
    >
      <path d="m5 12 5 5 9-10" />
    </svg>
  </span>
);

// ---------- layout helpers ----------
const SectionTitle = ({ children }) => (
  <h2 className="mb-3 mt-7 text-xl font-semibold text-gray-900">{children}</h2>
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl bg-white p-4 shadow-sm sm:p-5 ${className}`}>
    {children}
  </div>
);

const FreelancerPersonalForm = () => {
  const [form] = Form.useForm();

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [proficiencyOptions, setProficiencyOptions] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

  const email = Form.useWatch("email", form);
  const about = Form.useWatch("about", form);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email ?? "");

  // Same API, different parent ids – fired together
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [langRes, profRes] = await Promise.all([
          getCategory(PARENT_IDS.language),
          getCategory(PARENT_IDS.proficiency),
        ]);
        // TODO: adjust to where the list lives in your response
        setLanguageOptions(toOptions(langRes?.data?.data ?? langRes?.data));
        setProficiencyOptions(toOptions(profRes?.data?.data ?? profRes?.data));
      } catch (err) {
        console.error("Failed to load dropdown options", err);
      } finally {
        setOptionsLoading(false);
      }
    };
    loadOptions();
  }, []);

  const handleVerifyPhone = () => {
    // TODO: send OTP to form.getFieldValue("phone")
  };

  const handleVerifyZip = () => {
    // TODO: look up form.getFieldValue("zip"), then
    // form.setFieldsValue({ city, state, country })
  };

  // Next button (in the layout footer) submits this form through its id
  const handleFinish = (values) => {
    // TODO: save this step ({ ...values, avatar: avatarFile }),
    // then navigate to the next step
    console.log({ ...values, avatar: avatarFile });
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
      <div className="mx-auto w-[95%] px-4 pb-8 pt-5 sm:px-6 md:w-[75%]">
        <Form
          id="step-form"
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={handleFinish}
          scrollToFirstError
          initialValues={{ languages: [{}] }}
          style={{ "--field-h": `${FIELD_HEIGHT}px` }}
          className="[&_.ant-form-item]:!mb-3 [&_.ant-form-item-label]:!pb-1 [&_.ant-form-item-label>label]:!h-auto [&_.ant-form-item-label>label]:!w-full [&_.ant-form-item-label>label]:!text-sm sm:[&_.ant-form-item-label>label]:!text-base [&_.ant-form-item-label>label]:!font-medium [&_.ant-form-item-label>label]:!text-gray-900 [&_.ant-form-item-explain-error]:!text-sm [&_.ant-form-item-control-input-content>input]:!h-[var(--field-h)] [&_.ant-input-affix-wrapper]:!h-[var(--field-h)] [&_.ant-select:not(.ant-select-sm)>.ant-select-selector]:!h-[var(--field-h)]"
        >
          {/* ---------- Basic Information ---------- */}
          <h1 className="text-lg font-semibold text-gray-900 sm:text-2xl">
            Basic Information
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-4 text-gray-800">
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry. Lorem Ipsum has been the industry's standard dummy text
            ever since
          </p>

          <Card className="mt-5">
            {/* avatar */}
            <div className="flex flex-col items-center">
              <span className="text-xs font-medium text-gray-900">
                Add profile
              </span>
              <Upload
                accept="image/*"
                maxCount={1}
                showUploadList={false}
                beforeUpload={(file) => {
                  setAvatarFile(file);
                  setAvatarPreview(URL.createObjectURL(file));
                  return false; // don't auto-upload
                }}
              >
                <div className="relative mt-2 h-20 w-20 cursor-pointer rounded-full bg-blue-100 sm:h-24 sm:w-24">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Profile"
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full overflow-hidden rounded-full p-2">
                      <PersonIcon />
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-blue-500">
                    <CameraIcon />
                  </span>
                </div>
              </Upload>
            </div>

            <Form.Item
              label="Full Name"
              name="fullName"
              className="!mb-0 !mt-3"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Enter your full name",
                },
                { max: 100, message: "Name cannot exceed 100 characters" },
              ]}
            >
              <Input placeholder="Enter your full name" className="!text-sm" />
            </Form.Item>
          </Card>

          {/* ---------- Contact Details ---------- */}
          <SectionTitle>Contact Details</SectionTitle>
          <Card>
            <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Enter email" },
                  { type: "email", message: "Enter a valid email" },
                ]}
              >
                <Input
                  placeholder="Enter email"
                  suffix={isEmailValid ? <CheckIcon /> : <span />}
                  className="!text-sm"
                />
              </Form.Item>

              <Form.Item
                label="Phone Number"
                name="phone"
                normalize={(v) => onlyDigits(v, PHONE_LENGTH)}
                rules={[
                  { required: true, message: "Enter mobile number" },
                  {
                    pattern: new RegExp(`^[0-9]{${PHONE_LENGTH}}$`),
                    message: `Enter a ${PHONE_LENGTH}-digit number`,
                  },
                ]}
              >
                <Input
                  inputMode="numeric"
                  type="tel"
                  placeholder="Enter Mobile Number"
                  className="!text-sm"
                  prefix={
                    <span className="mr-1 border-r border-gray-200 pr-3 text-gray-500">
                      +91
                    </span>
                  }
                  suffix={
                    <button
                      type="button"
                      onClick={handleVerifyPhone}
                      className="cursor-pointer text-xs font-medium text-blue-500 hover:text-blue-600"
                    >
                      Verify
                    </button>
                  }
                />
              </Form.Item>

              <Form.Item
                label="Zip / Postal code"
                name="zip"
                rules={[{ required: true, message: "Enter postal code" }]}
              >
                <ZipInput onVerify={handleVerifyZip} />
              </Form.Item>

              <Form.Item
                label="Street Address"
                name="street"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Enter street address",
                  },
                  {
                    max: 250,
                    message: "Street address cannot exceed 250 characters",
                  },
                ]}
              >
                <Input
                  placeholder="Enter your street Address"
                  className="!text-sm"
                />
              </Form.Item>

              <Form.Item
                label="City"
                name="city"
                rules={[{ required: true, message: "Enter city" }]}
              >
                <Input placeholder="Enter city" className="!text-sm" />
              </Form.Item>

              <Form.Item
                label="State"
                name="state"
                rules={[{ required: true, message: "Enter state" }]}
              >
                <Input placeholder="Enter state" className="!text-sm" />
              </Form.Item>

              <Form.Item
                label="Country"
                name="country"
                rules={[{ required: true, message: "Enter country" }]}
                className="!mb-0"
              >
                <Input placeholder="Enter country" className="!text-sm" />
              </Form.Item>
            </div>
          </Card>

          {/* ---------- Language Known ---------- */}
          <SectionTitle>Language Known</SectionTitle>
          <Form.List name="languages">
            {(fields, { add, remove }) => (
              <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                {fields.map(({ key, name }, index) => (
                  <div
                    key={key}
                    className={`p-4 sm:p-5 ${index > 0 ? "border-t border-gray-100" : ""}`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-900 sm:text-base">
                        Language {String(index + 1).padStart(2, "0")}
                      </h3>
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={() => remove(name)}
                          className="cursor-pointer text-xs font-medium text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                      <Form.Item
                        label="Language"
                        name={[name, "language"]}
                        rules={[
                          { required: true, message: "Select a language" },
                        ]}
                        className="!mb-3 sm:!mb-0"
                      >
                        <Select
                          placeholder="Select language"
                          options={languageOptions}
                          loading={optionsLoading}
                          showSearch
                          optionFilterProp="label"
                          className="!text-sm"
                        />
                      </Form.Item>
                      <Form.Item
                        label="Proficiency level"
                        name={[name, "proficiency"]}
                        rules={[
                          {
                            required: true,
                            message: "Select proficiency level",
                          },
                        ]}
                        className="!mb-0"
                      >
                        <Select
                          placeholder="Select level"
                          options={proficiencyOptions}
                          loading={optionsLoading}
                          className="!text-sm"
                        />
                      </Form.Item>
                    </div>
                  </div>
                ))}

                <div className="flex justify-center border-t border-gray-100 py-3">
                  <Button
                    type="primary"
                    shape="round"
                    onClick={() => add()}
                    className="!h-9 !min-w-28 !text-sm !font-medium"
                  >
                    + Add
                  </Button>
                </div>
              </div>
            )}
          </Form.List>

          {/* ---------- Tell About Your Self ---------- */}
          <SectionTitle>Tell About Your Self</SectionTitle>
          <Card>
            <Form.Item
              name="about"
              colon={false}
              className="!mb-0"
              label={
                <span className="flex w-full items-center justify-between gap-x-1">
                  <span>About your Self</span>
                  <span className="text-xs font-normal text-gray-500">
                    {(about ?? "").length}/{ABOUT_MAX}
                  </span>
                </span>
              }
            >
              <Input.TextArea
                rows={4}
                maxLength={ABOUT_MAX}
                placeholder="Tell about yourself in few lines"
                style={{ borderRadius: 8, resize: "none" }}
                className="!text-sm !py-3"
              />
            </Form.Item>
          </Card>
        </Form>
      </div>
    </ConfigProvider>
  );
};

export default FreelancerPersonalForm;
