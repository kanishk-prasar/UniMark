import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileTabs from '../components/profile/ProfileTabs';

const ProfilePage = () => {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <ProfileHeader />
        <ProfileTabs />
      </div>
    </div>
  );
};

export default ProfilePage;
