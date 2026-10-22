import Header from "../../../components/Header";
import ProfileForm from "../../../components/forms/ClientProfileForm";

const ClientProfile = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header purpose="auth" />

      <main className="mx-auto w-full">
        <ProfileForm />
      </main>
    </div>
  );
};

export default ClientProfile;
