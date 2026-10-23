import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button, ConfigProvider, Tag } from "antd";
import Header from "../../../../components/Header";
import { postProject } from "../../../../api/client.api";
import useLoadingStore from "../../../../store/LoadingStore";
import icons from "../../../../config/Icons";

const PencilIcon = () => (
  <img
    src={icons.EditIcon}
    alt="Edit icon"
    className="h-5 w-5 object-contain"
  />
);

// White card with a small title and a gray value
const InfoCard = ({ title, children, className = "" }) => (
  <div className={`rounded-xl bg-white p-4 shadow-sm ${className}`}>
    <h3 className="text-base font-medium text-gray-900">{title}</h3>
    <div className="mt-2 break-words text-sm leading-6 text-gray-500">
      {children}
    </div>
  </div>
);

const ProjectPreview = () => {
  const navigate = useNavigate();
  const { state: data } = useLocation(); // sent by the post-project page

  const setIsLoading = useLoadingStore((state) => state.setIsLoading);
  const IsLoading = useLoadingStore((state) => state.isLoading);

  // opened directly / refreshed, so there is nothing to preview
  if (!data) return <Navigate to="/post-project" replace />;

  const { labels = {} } = data;

  // Go back to the form with everything the user entered
  // (navigate(-1) can't carry data, so we open the route again with the state)
  const goToEdit = () => navigate("/post-project", { state: data });

  const handleSubmit = async () => {
    const payload = {
      title: data.title,
      description: data.description,
      skills: data.skills.join(","),
      talent_role: data.talentRole,
      duration: Number(data.duration),
      duration_type: data?.labels?.durationUnit,
      experience: data.experience,
      price: Number(data.price),
      price_type: data.priceType,
      open_position: Number(data.openPosition),
    };

    try {
      setIsLoading(true);

      const response = await postProject(payload);

      if (response?.success === 1) {
        navigate("/");
      }
    } catch (err) {
      console.error("Failed to post project", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ConfigProvider
      theme={{ token: { colorPrimary: "#0088FF", fontFamily: "inherit" } }}
    >
      <Header purpose="auth" />

      <section className="min-h-[calc(100dvh-3.5rem)] w-full bg-[#f4f4f4] px-4 py-6 sm:min-h-[calc(100dvh-4rem)] sm:px-6">
        <div className="mx-auto w-[95%] sm:w-[90%] md:w[85%]">
          {/* Heading + Edit */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <h1 className="text-lg font-semibold text-gray-900 sm:text-2xl">
              Project Post Preview
            </h1>
            <Button
              shape="round"
              icon={<PencilIcon />}
              onClick={goToEdit}
              className="!h-9 !border-blue-500 !bg-blue-50 !px-5 !text-sm !font-medium !text-blue-500"
            >
              Edit
            </Button>
          </div>

          <div className="space-y-3">
            <InfoCard title="Project Title">{data.title}</InfoCard>

            <InfoCard title="Project Description">
              <p className="whitespace-pre-wrap">{data.description}</p>
            </InfoCard>

            <InfoCard title="Skills">
              <div className="flex flex-wrap gap-2">
                {(labels.skills ?? []).map((skill, i) => (
                  <Tag
                    key={`${skill}-${i}`}
                    className="!m-0 !rounded-full !border-blue-500 !bg-blue-50 !px-4 !py-1.5 !text-sm !text-blue-500"
                  >
                    {skill}
                  </Tag>
                ))}
              </div>
            </InfoCard>

            <InfoCard title="Freelancer Role or position">
              {labels.talentRole}
            </InfoCard>

            {/* 2 per row on mobile, 4 in one row on large screens */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <InfoCard title="Project Duration">
                {data.duration}-{labels.durationUnit}
              </InfoCard>
              <InfoCard title="Experience">{labels.experience}</InfoCard>
              <InfoCard title="Project Price">
                {data.price}-{labels.priceType}
              </InfoCard>
              <InfoCard title="Open Position">
                {data.openPosition} freelancers
              </InfoCard>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex justify-end gap-3">
            <Button
              shape="round"
              onClick={goToEdit}
              className="!h-10 !min-w-28 !border-gray-900 !text-sm !font-medium !text-gray-900 sm:!min-w-36"
            >
              Back
            </Button>
            <Button
              type="primary"
              shape="round"
              loading={IsLoading}
              onClick={handleSubmit}
              className="!h-10 !min-w-28 !text-sm !font-medium sm:!min-w-36"
            >
              Post
            </Button>
          </div>
        </div>
      </section>
    </ConfigProvider>
  );
};

export default ProjectPreview;
