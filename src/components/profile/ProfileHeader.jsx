import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ChangePasswordModal from './ChangePasswordModal';

const ProfileHeader = () => {
  const { user } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (!user) return null;

  const maskPhone = (phone) => {
    if (phone.length < 10) return phone;
    return `+91 XXXXX-${phone.slice(-5)}`;
  };

  return (
    <>
      <div className="card p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary-dark rounded-full flex items-center justify-center">
              <span className="text-white text-3xl font-bold">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{user.fullName}</h1>
              {user.isVerified && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-success/10 text-success border border-success/20 w-fit">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Verified Student
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <p className="text-slate-500 mb-1">University Email</p>
                <p className="text-slate-900 font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Registration Number</p>
                <p className="text-slate-900 font-medium">{user.registrationNumber || user.studentId}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Hostel/Block</p>
                <p className="text-slate-900 font-medium">{user.hostelBlock}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Contact Number</p>
                <p className="text-slate-900 font-medium">{maskPhone(user.phoneNumber)}</p>
              </div>
            </div>

            {/* Change Password Button */}
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="inline-flex items-center px-4 py-2 btn-secondary text-sm"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              Change Password
            </button>
          </div>

          {/* ID Card Preview - Only show if exists (legacy users) */}
          {user.idCardImage && (
            <div className="flex-shrink-0">
              <p className="text-sm text-slate-500 mb-2">Student ID Card</p>
              <img
                src={user.idCardImage}
                alt="Student ID"
                className="w-full md:w-32 h-auto rounded-lg border border-slate-200"
              />
            </div>
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  );
};

export default ProfileHeader;
