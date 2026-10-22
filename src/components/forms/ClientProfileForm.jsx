import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Button,
  ConfigProvider,
  Form,
  Input,
  Select,
  Upload,
  theme,
  Spin,
} from "antd";
import { onlyDigits } from "../../utils/helper.js";
import countries from "world-countries";
import { isValidPhoneNumber } from "libphonenumber-js";
import "flag-icons/css/flag-icons.min.css";
import { getCategory } from "../../api/dropdown.api.js";
import useLoadingStore from "../../store/LoadingStore.js";
import { me, requestOtp } from "../../api/auth.api.js";
import useClientProfileFormStore from "../../store/ClientProfileFormStore.js";
import useProfileStore from "../../store/UserProfileStore.js";
import { uploadImage } from "../../api/media.api.js";
import { createClientProfile } from "../../api/client.api.js";
import userProfileStore from "../../store/UserProfileStore.js";

// TODO: put your real integer payloads here
const CATEGORY_IDS = {
  industryType: 1,
  industrySize: 7,
};

// TODO: adjust to the shape of one item in your response
const toOptions = (list = []) =>
  list.map((item) => ({ value: item.id, label: item.name }));

const ABOUT_MAX = 500;
const PHONE_LENGTH = 10;

// ONE height for every input / select / custom control in this form.
// Change this number and all fields follow.
const FIELD_HEIGHT = 42;

// ---------- small custom controls (Form.Item passes value / onChange) ----------
// Their height comes from the antd theme (controlHeight = FIELD_HEIGHT).

// "URL" blue segment + input
const UrlInput = ({ value, onChange }) => {
  const { token } = theme.useToken();

  return (
    <div
      style={{ height: token.controlHeight }}
      className="flex overflow-hidden rounded-full border border-gray-200 bg-white transition focus-within:border-blue-500"
    >
      <span className="flex items-center bg-blue-500 px-5 text-sm font-medium text-white">
        URL
      </span>
      <input
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="Paste URL"
        className="min-w-0 flex-1 bg-transparent px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
    </div>
  );
};

const ZipInput = ({
  value,
  onChange,
  onGetDetails,
  loading,
  isPincodeValid,
  setIsPincodeValid,
}) => {
  const { token } = theme.useToken();

  useEffect(() => {
    setIsPincodeValid(/^\d{6}$/.test(value ?? ""));
  }, [value, setIsPincodeValid]);

  return (
    <div
      style={{ height: token.controlHeight }}
      className="flex overflow-hidden rounded-full border border-gray-200 bg-white transition focus-within:border-blue-500"
    >
      <input
        value={value ?? ""}
        onChange={(e) => {
          const pincode = e.target.value;
          onChange?.(pincode);
          setIsPincodeValid(/^\d{6}$/.test(pincode));
        }}
        placeholder="Enter Postal code"
        className="min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />

      <button
        type="button"
        onClick={onGetDetails}
        disabled={loading}
        className={`shrink-0 px-4 text-sm font-medium text-white transition cursor-pointer disabled:cursor-not-allowed ${
          isPincodeValid
            ? "bg-blue-500 hover:bg-blue-600"
            : "bg-[#808080] hover:bg-gray-500"
        }`}
      >
        {loading ? "Getting Details..." : "Get Details"}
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

const ArrowUpIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

// ---------- layout helpers ----------
const SectionTitle = ({ children, hint }) => (
  <h2 className="mb-3 mt-7 flex items-baseline gap-2 text-base font-semibold text-gray-900 sm:text-lg">
    {children}
    {hint && (
      <span className="text-[10px] font-normal text-gray-500">{hint}</span>
    )}
  </h2>
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl bg-white p-4 shadow-sm sm:p-5 ${className}`}>
    {children}
  </div>
);

const getFlagEmoji = (countryCode) =>
  countryCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));

const countryOptions = countries
  .filter((country) => country.idd?.root && country.cca2)
  .map((country) => ({
    value: country.cca2,
    dialCode: country.idd.root + (country.idd.suffixes?.[0] ?? ""),
    flag: getFlagEmoji(country.cca2),
    countryName: country.name.common,
    label: `${country.name.common} (${country.idd.root}${country.idd.suffixes?.[0] ?? ""})`,
  }))
  .sort((a, b) => a.countryName.localeCompare(b.countryName));

const ClientProfileForm = () => {
  const setIsLoading = useLoadingStore((state) => state.setIsLoading);

  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const {
    formValues,
    selectedCountry,
    avatarFile,
    avatarPreview,
    verifiedEmail,
    verifiedPhone,
    setFormValues,
    setSelectedCountry: saveSelectedCountry,
    setAvatar,
    setVerifiedEmail,
    setVerifiedPhone,
    clearVerifiedEmail,
    clearVerifiedPhone,
  } = useClientProfileFormStore();

  const scrollRef = useRef(null);

  // const [avatarPreview, setAvatarPreview] = useState(null);
  // const [avatarFile, setAvatarFile] = useState(null);
  // const [selectedCountry, setSelectedCountry] = useState("IN");
  const [industryTypes, setIndustryTypes] = useState([]);
  const [industrySizes, setIndustrySizes] = useState([]);
  const [isGettingDetails, setIsGettingDetails] = useState(false);
  const [isPincodeValid, setIsPincodeValid] = useState(false);
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [isRequestingEmailOtp, setIsRequestingEmailOtp] = useState(false);

  const phoneValue = Form.useWatch("phone", form);
  const email = Form.useWatch("email", form);
  const about = Form.useWatch("about", form);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
    (email ?? "").trim(),
  );

  const selectedDialCode = useMemo(
    () =>
      countryOptions.find((country) => country.value === selectedCountry)
        ?.dialCode ?? "+91",
    [selectedCountry],
  );

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setIsLoading(true);
        const [typesRes, sizesRes] = await Promise.all([
          getCategory({ parent_id: CATEGORY_IDS.industryType }),
          getCategory({ parent_id: CATEGORY_IDS.industrySize }),
        ]);

        // TODO: adjust to where the list lives in your response
        setIndustryTypes(toOptions(typesRes?.data?.data ?? typesRes?.data));
        setIndustrySizes(toOptions(sizesRes?.data?.data ?? sizesRes?.data));
      } catch (err) {
        console.error("Failed to load dropdown options", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadOptions();
  }, []);

  const isEmailVerified =
    !!email && verifiedEmail?.email === String(email).trim().toLowerCase();

  const isPhoneVerified =
    !!phoneValue &&
    verifiedPhone?.phn_num === String(phoneValue) &&
    verifiedPhone?.c_code === selectedDialCode;

  // Restore values when returning from the Verify component.
  useEffect(() => {
    form.setFieldsValue(formValues);
  }, [form]); // Intentionally restore only when the form instance mounts.

  // Receive the successful verification result from React Router state.
  useEffect(() => {
    const state = location.state;

    if (state?.is_verified !== 1) return;

    const { email, phn_num, c_code, purpose, is_verified } = state;

    const updates = {};

    if (email) {
      updates.email = email;
    }

    if (phn_num) {
      updates.phone = String(phn_num);
    }

    if (Object.keys(updates).length > 0) {
      form.setFieldsValue(updates);
      setFormValues(updates);
    }

    if (c_code) {
      const matchingCountry = countryOptions.find(
        (country) => country.dialCode === c_code,
      );

      if (matchingCountry) {
        saveSelectedCountry(matchingCountry.dialCode);
      }
    }

    if (purpose === "phone-verification" && phn_num && c_code) {
      setVerifiedPhone(String(phn_num), c_code);
    }

    if (purpose === "email-verification" && email) {
      setVerifiedEmail(email);
    }

    // Clear the route state after processing the verification result.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    location.key,
    location.pathname,
    location.state,
    form,
    navigate,
    setFormValues,
    saveSelectedCountry,
    setVerifiedPhone,
    setVerifiedEmail,
  ]);

  const isPhoneValid =
    !!phoneValue && isValidPhoneNumber(`${selectedDialCode}${phoneValue}`);
  const shouldShowPhoneVerify = isPhoneValid && !isPhoneVerified;

  const scrollToTop = () =>
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });

  const handleVerifyPhone = async () => {
    if (!isPhoneValid || isRequestingOtp) return;

    try {
      setIsRequestingOtp(true);

      const payload = {
        email: "",
        phn_num: phoneValue,
        c_code: selectedDialCode,
        type: 2,
      };

      const response = await requestOtp(payload);

      if (response?.success === 1) {
        navigate("/verify", {
          state: {
            phn_num: phoneValue,
            c_code: selectedDialCode,
            purpose: "phone-verification",
            returnto: "/client-profile",
            type: "phone",
          },
        });
      }
    } catch (error) {
      console.error("Phone OTP request failed:", error);
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!isEmailValid || isEmailVerified || isRequestingEmailOtp) {
      return;
    }

    try {
      setIsRequestingEmailOtp(true);

      const payload = {
        email: email.trim(),
        phn_num: "",
        c_code: "",
        type: 0, // Confirm the correct email OTP type with your backend.
      };

      const response = await requestOtp(payload);

      if (response?.success === 1) {
        navigate("/verify", {
          state: {
            email: email.trim(),
            phn_num: "",
            c_code: "",
            purpose: "email-verification",
            returnto: "/client-profile",
            type: "email",
          },
        });
      }
    } catch (error) {
      console.error("Email OTP request failed:", error);
    } finally {
      setIsRequestingEmailOtp(false);
    }
  };

  const handleGetDetails = async () => {
    // validate the zip field first, so the "Enter postal code" error shows if it's empty
    try {
      await form.validateFields(["zip"]);
    } catch {
      return;
    }

    const pincode = String(form.getFieldValue("zip") ?? "").trim();

    // Indian PIN codes are exactly 6 digits
    if (!/^\d{6}$/.test(pincode)) {
      form.setFields([
        { name: "zip", errors: ["Enter a valid 6-digit postal code"] },
      ]);
      return;
    }

    try {
      setIsGettingDetails(true);

      const response = await fetch(
        `https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`,
      );
      const data = await response.json();

      if (data?.[0]?.Status === "Success" && data[0].PostOffice?.length) {
        const postOffice = data[0].PostOffice[0];

        form.setFieldsValue({
          city: postOffice.District,
          state: postOffice.State,
          country: postOffice.Country,
        });

        // clear any old "required" errors on the fields we just filled
        form.setFields([
          { name: "zip", errors: [] },
          { name: "city", errors: [] },
          { name: "state", errors: [] },
          { name: "country", errors: [] },
        ]);
      } else {
        form.setFields([
          { name: "zip", errors: ["No details found for this postal code"] },
        ]);
      }
    } catch (err) {
      console.error("Failed to fetch postal code details", err);
      form.setFields([
        {
          name: "zip",
          errors: ["Unable to fetch details. Please enter manually"],
        },
      ]);
    } finally {
      setIsGettingDetails(false);
    }
  };

  const handleFinish = async () => {
    try {
      setIsLoading(true);

      // Get the latest values directly from Zustand
      const {
        formValues,
        avatarFile,
        selectedCountry,
        verifiedEmail,
        verifiedPhone,
      } = useClientProfileFormStore.getState();

      // Step 1: Upload media
      if (!avatarFile) {
        console.error("Please upload a company logo");
        return;
      }

      const mediaFormData = new FormData();
      mediaFormData.append("file", avatarFile);

      const mediaResponse = await uploadImage(mediaFormData);

      // Stop if media upload fails or returns an empty array
      if (
        mediaResponse?.success !== 1 ||
        !Array.isArray(mediaResponse?.data) ||
        mediaResponse.data.length === 0
      ) {
        console.error("Media upload failed");
        return;
      }

      // Step 2: Extract uploaded image URL
      const media_id = mediaResponse.data[0];

      if (!media_id) {
        console.error("Uploaded media Id is missing");
        return;
      }

      console.log(selectedCountry);

      // Step 3: Build profile payload from Zustand values
      const payload = {
        // ...formValues,
        // avatar: media_id,
        // selectedCountry,
        // verifiedEmail,
        // verifiedPhone,

        name: formValues.ownerName,
        profile: media_id,
        com_name: formValues.companyName,
        com_type: formValues.industryType || null,
        com_size: formValues.industrySize || null,
        com_site: formValues.website || "",
        email: formValues.email,
        phn_num: formValues.phone,
        c_code: selectedCountry,
        zip_code: formValues.zip,
        address: formValues.street,
        city: formValues.city,
        state: formValues.state,
        country: formValues.country,
        lat: formValues.lat || null,
        lng: formValues.lng || null,
        about: formValues.about,
      };

      // Step 4: Call your client profile POST API
      const profileResponse = await createClientProfile(payload);

      if (profileResponse?.success !== 1) {
        console.error("Client profile creation failed");
        return;
      }

      // Fetch the latest user details

      await userProfileStore.getState().fetchMe();

      // Step 5: Navigate after successful profile creation
      navigate("/");
    } catch (error) {
      console.error("Client profile submission failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const Flag = ({ code }) => (
    <span
      className={`fi fi-${code.toLowerCase()} rounded-[2px] text-base`}
      aria-hidden="true"
    />
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#0088FF",
          borderRadius: 999, // pill inputs
          borderRadiusLG: 12,
          borderRadiusSM: 8,
          controlHeight: FIELD_HEIGHT, // single source for every input height
          fontSize: 14, // matches the text-sm used on the inputs
          colorBorder: "#e5e7eb",
          fontFamily: "inherit",
        },
      }}
    >
      {/* fills only the space under the header (h-14 mobile / h-16 sm+) */}
      <section className="relative flex h-[calc(100dvh-3.5rem)] w-full flex-col !bg-gradient-to-br from-sky-50 via-emerald-50 to-orange-50 sm:h-[calc(100dvh-4rem)]">
        {/* ---------- scrollable page: form + footer actions ---------- */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
          <div className="mx-auto w-[95%] md:w-[75%] px-4 pb-8 pt-5 sm:px-6">
            <Form
              form={form}
              layout="vertical"
              requiredMark={false}
              onFinish={handleFinish}
              onValuesChange={(changedValues, allValues) => {
                setFormValues(allValues);

                if (
                  Object.prototype.hasOwnProperty.call(changedValues, "email")
                ) {
                  clearVerifiedEmail();
                }

                if (
                  Object.prototype.hasOwnProperty.call(changedValues, "phone")
                ) {
                  clearVerifiedPhone();
                }
              }}
              scrollToFirstError
              style={{ "--field-h": `${FIELD_HEIGHT}px` }}
              className="[&_.ant-form-item]:!mb-3 [&_.ant-form-item-label]:!pb-1 [&_.ant-form-item-label>label]:!h-auto [&_.ant-form-item-label>label]:!text-[11px] [&_.ant-form-item-label>label]:!font-medium [&_.ant-form-item-label>label]:!text-gray-900 [&_.ant-form-item-explain-error]:!text-sm [&_.ant-form-item-control-input-content>input]:!h-[var(--field-h)] [&_.ant-input-affix-wrapper]:!h-[var(--field-h)] [&_.ant-select:not(.ant-select-sm)>.ant-select-selector]:!h-[var(--field-h)]"
            >
              {/* ---------- Basic Information ---------- */}
              <h1 className="text-lg font-semibold text-gray-900 sm:text-2xl">
                Basic Information
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-4 text-gray-800">
                Lorem Ipsum is simply dummy text of the printing and typesetting
                industry. Lorem Ipsum has been the industry's standard dummy
                text ever since
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                {/* avatar */}
                <Card className="flex items-center justify-center !py-6">
                  <Form.Item
                    name="avatar"
                    valuePropName="fileList"
                    getValueFromEvent={(e) => e?.fileList ?? []}
                    rules={[
                      { required: true, message: "Upload a profile image" },
                    ]}
                    className="!mb-0 !w-full"
                    style={{ textAlign: "center" }}
                  >
                    <Upload
                      accept="image/*"
                      maxCount={1}
                      showUploadList={false}
                      beforeUpload={(file) => {
                        const preview = URL.createObjectURL(file);
                        setAvatar(file, preview);
                        form.setFieldsValue({
                          avatar: [
                            {
                              uid: file.uid,
                              name: file.name,
                              status: "done",
                              originFileObj: file,
                            },
                          ],
                        });
                        return false;
                      }}
                    >
                      <div className="relative mx-auto h-30 w-30 cursor-pointer rounded-full bg-blue-100">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt="Company logo"
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full overflow-hidden rounded-full p-2">
                            <PersonIcon />
                          </div>
                        )}

                        <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-blue-500 text-base leading-none text-white">
                          +
                        </span>
                      </div>
                    </Upload>
                  </Form.Item>
                </Card>

                {/* owner + company */}
                <Card>
                  <Form.Item
                    label={<span className="text-base">Owner Name</span>}
                    name="ownerName"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: "Enter owner name",
                      },
                      {
                        max: 100,
                        message: "Owner name cannot exceed 100 characters",
                      },
                    ]}
                    className="!text-base"
                  >
                    <Input
                      placeholder="Enter owner name"
                      className="!text-sm"
                    />
                  </Form.Item>
                  <Form.Item
                    label={
                      <span className="text-base">
                        Company Name{" "}
                        <span className="text-sm font-normal text-gray-400">
                          (Optional)
                        </span>
                      </span>
                    }
                    name="companyName"
                    rules={[
                      {
                        // required: true,
                        whitespace: true,
                        message: "Enter company name",
                      },
                      {
                        max: 150,
                        message: "Company name cannot exceed 150 characters",
                      },
                    ]}
                    className="!mb-0"
                  >
                    <Input
                      placeholder="Enter Your Company Name"
                      className="!text-sm"
                    />
                  </Form.Item>
                </Card>
              </div>

              {/* ---------- Company Details ---------- */}
              <SectionTitle
                hint={
                  <span className="text-sm font-normal text-gray-400">
                    (Optional)
                  </span>
                }
              >
                <span className="!text-xl">Company Details</span>
              </SectionTitle>
              <Card>
                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  <Form.Item
                    label={
                      <span className="text-base">Industry Service Type</span>
                    }
                    name="industryType"
                  >
                    <Select
                      placeholder="Enter Industry Type"
                      options={industryTypes}
                      allowClear
                      className="!text-sm"
                    />
                  </Form.Item>
                  <Form.Item
                    label={
                      <span className="text-base">
                        Industry Size (Employees)
                      </span>
                    }
                    name="industrySize"
                  >
                    <Select
                      placeholder="Select Industry size"
                      options={industrySizes}
                      allowClear
                      className="!text-sm"
                    />
                  </Form.Item>
                  <Form.Item
                    label={<span className="text-base">Company Website</span>}
                    name="website"
                    className="sm:col-span-2 !mb-0 !text-sm"
                    rules={[
                      {
                        type: "url",
                        message: "Enter a valid website URL",
                      },
                    ]}
                  >
                    <UrlInput />
                  </Form.Item>
                </div>
              </Card>

              {/* ---------- Contact Details ---------- */}
              <SectionTitle>
                <span className="text-xl">Contact Details</span>
              </SectionTitle>
              <Card>
                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  <Form.Item
                    label={<span className="!text-base">Email</span>}
                    name="email"
                    rules={[
                      { required: true, message: "Enter email" },
                      { type: "email", message: "Enter a valid email" },
                    ]}
                  >
                    <Input
                      placeholder="Enter email"
                      className="!text-sm"
                      suffix={
                        isEmailVerified ? (
                          <CheckIcon />
                        ) : isEmailValid ? (
                          <button
                            type="button"
                            onClick={handleVerifyEmail}
                            disabled={isRequestingEmailOtp}
                            className="cursor-pointer pe-4 font-medium text-blue-500 transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isRequestingEmailOtp ? "Sending..." : "Verify"}
                          </button>
                        ) : null
                      }
                    />
                  </Form.Item>

                  <Form.Item
                    label={<span className="!text-base">Phone Number</span>}
                    name="phone"
                    normalize={(value) => onlyDigits(value, 15)}
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: "Enter mobile number",
                      },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();

                          if (
                            !isValidPhoneNumber(`${selectedDialCode}${value}`)
                          ) {
                            return Promise.reject(
                              new Error(
                                "Enter a valid phone number for the selected country",
                              ),
                            );
                          }

                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input
                      inputMode="numeric"
                      type="tel"
                      placeholder="Enter Mobile Number"
                      className="!text-sm"
                      suffix={
                        isPhoneVerified ? (
                          <CheckIcon />
                        ) : isPhoneValid ? (
                          <button
                            type="button"
                            onClick={handleVerifyPhone}
                            disabled={isRequestingOtp}
                            className="font-medium pe-4 text-blue-500 transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                          >
                            {isRequestingOtp ? "Sending..." : "Verify"}
                          </button>
                        ) : null
                      }
                      prefix={
                        <Select
                          showSearch
                          size="small"
                          value={
                            countryOptions.find(
                              (item) => item.dialCode === selectedCountry,
                            )?.value || "IN"
                          }
                          onChange={(country) => {
                            const selectedOption = countryOptions.find(
                              (item) => item.value === country,
                            );

                            saveSelectedCountry(
                              selectedOption?.dialCode || "+91",
                            );

                            clearVerifiedPhone();
                            form.validateFields(["phone"]).catch(() => {});
                          }}
                          options={countryOptions}
                          optionFilterProp="label"
                          popupMatchSelectWidth={280}
                          variant="borderless"
                          className="w-[105px] !text-sm"
                          aria-label="Select country calling code"
                          labelRender={({ value }) => {
                            const country = countryOptions.find(
                              (item) => item.value === value,
                            );

                            return country ? (
                              <span className="flex items-center gap-1.5">
                                <Flag code={country.value} />
                                {country.dialCode}
                              </span>
                            ) : (
                              "+91"
                            );
                          }}
                          optionRender={(option) => (
                            <span className="flex items-center gap-2">
                              <Flag code={option.data.value} />
                              <span>
                                {option.data.countryName} (
                                {option.data.dialCode})
                              </span>
                            </span>
                          )}
                        />
                      }
                    />
                  </Form.Item>

                  <Form.Item
                    label={
                      <span className="!text-base">Zip / Postal code</span>
                    }
                    name="zip"
                    rules={[{ required: true, message: "Enter postal code" }]}
                  >
                    <ZipInput
                      onGetDetails={handleGetDetails}
                      loading={isGettingDetails}
                      isPincodeValid={isPincodeValid}
                      setIsPincodeValid={setIsPincodeValid}
                    />
                  </Form.Item>

                  <Form.Item
                    label={<span className="text-base">Street Address</span>}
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
                    label={<span className="text-base">City</span>}
                    name="city"
                    rules={[{ required: true, message: "Enter city" }]}
                  >
                    <Input placeholder="Enter city" className="!text-sm" />
                  </Form.Item>

                  <Form.Item
                    label={<span className="text-base">State</span>}
                    name="state"
                    rules={[{ required: true, message: "Enter state" }]}
                  >
                    <Input placeholder="Enter state" className="!text-sm" />
                  </Form.Item>

                  <Form.Item
                    label={<span className="text-base">Country</span>}
                    name="country"
                    rules={[{ required: true, message: "Enter country" }]}
                    className="!mb-0"
                  >
                    <Input placeholder="Enter country" className="!text-sm" />
                  </Form.Item>
                </div>
              </Card>

              {/* ---------- Tell About Your Company ---------- */}
              <SectionTitle>
                <span className="!text-xl">Tell About Your Company</span>
              </SectionTitle>
              <Card>
                <Form.Item
                  name="about"
                  className="!mb-0"
                  label={
                    <span className="flex w-full items-center justify-between gap-x-1">
                      <span className="text-base">About your Company</span>
                      <span className="font-normal text-sm self-end text-gray-500">
                        {(about ?? "").length}/{ABOUT_MAX}
                      </span>
                    </span>
                  }
                  colon={false}
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please tell us about your company",
                    },
                  ]}
                >
                  <Input.TextArea
                    rows={4}
                    maxLength={ABOUT_MAX}
                    placeholder="Tell about Company in few lines"
                    style={{ borderRadius: 8, resize: "none" }}
                    className="!text-sm !py-3"
                  />
                </Form.Item>
              </Card>
            </Form>
          </div>

          {/* ---------- back to top ----------
              Zero-height sticky row: while scrolling the button stays 16px above the
              bottom of the screen; at the very end it rests above the footer,
              so it never overlaps the footer. */}
          <div className="pointer-events-none sticky bottom-0 z-10 flex h-0 justify-end px-4 sm:px-8">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="pointer-events-auto flex h-10 w-10 -translate-y-[calc(100%+1rem)] items-center justify-center rounded-full border border-blue-500 bg-white text-blue-500 shadow-sm transition hover:bg-blue-50"
            >
              <ArrowUpIcon />
            </button>
          </div>

          {/* ---------- footer actions: part of the page, after the form ---------- */}
          <div className="border-t border-gray-100 bg-white">
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
              <Button
                onClick={() => navigate(-1)}
                className="!h-9 !min-w-28 !border-gray-900 !text-sm !font-medium !text-gray-900 sm:!min-w-36"
              >
                Back
              </Button>
              <Button
                type="primary"
                onClick={() => form.submit()}
                className="!h-9 !min-w-32 !text-sm !font-medium sm:!min-w-44"
              >
                Create Profile
              </Button>
            </div>
          </div>
        </div>
      </section>
    </ConfigProvider>
  );
};

export default ClientProfileForm;
