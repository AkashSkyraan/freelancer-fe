import ClientProfile from "../pages/client/profile/Index";
import PostProject from "../pages/client/project/post-project/Index";
import ProjectPreview from "../pages/client/project/project-preview/Index";

const appRoutes = [
  // Client routes
  {
    path: "client-profile",
    element: <ClientProfile />,
  },
  {
    path: "post-project",
    element: <PostProject />,
  },
  {
    path: "project-preview",
    element: <ProjectPreview />,
  },

  // Add freelancer routes here
  // {
  //   path: "freelancer/profile",
  //   element: <FreelancerProfile />,
  // },
];

export default appRoutes;
