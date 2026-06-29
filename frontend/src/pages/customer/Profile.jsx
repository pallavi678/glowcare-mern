import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { userAPI } from '../../services';
import LoadingScreen from '../../components/common/LoadingScreen';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const addressForm = useForm();
  const passwordFormHook = useForm();

  const fetchProfile = async () => {
    try {
      const { data } = await userAPI.getProfile();
      setProfile(data.data.user);
      reset({
        firstName: data.data.user.firstName,
        lastName: data.data.user.lastName,
        phone: data.data.user.phone,
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const onUpdateProfile = async (data) => {
    try {
      const { data: res } = await userAPI.updateProfile(data);
      setProfile(res.data.user);
      setEditing(false);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const onAddAddress = async (data) => {
    try {
      const { data: res } = await userAPI.addAddress(data);
      setProfile({ ...profile, addresses: res.data.addresses });
      setShowAddressForm(false);
      addressForm.reset();
      toast.success('Address added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add address');
    }
  };

  const onDeleteAddress = async (id) => {
    try {
      const { data: res } = await userAPI.deleteAddress(id);
      setProfile({ ...profile, addresses: res.data.addresses });
      toast.success('Address deleted');
    } catch (error) {
      toast.error('Failed to delete address');
    }
  };

  const onChangePassword = async (data) => {
    try {
      await userAPI.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setPasswordForm(false);
      passwordFormHook.reset();
      toast.success('Password changed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Personal Information</h2>
            <Button variant="ghost" size="sm" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : 'Edit'}
            </Button>
          </div>

          {editing ? (
            <form onSubmit={handleSubmit(onUpdateProfile)} className="grid sm:grid-cols-2 gap-4">
              <Input label="First Name" error={errors.firstName?.message} {...register('firstName', { required: 'Required' })} />
              <Input label="Last Name" error={errors.lastName?.message} {...register('lastName', { required: 'Required' })} />
              <Input label="Phone" {...register('phone')} />
              <div className="sm:col-span-2">
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{profile.firstName} {profile.lastName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{profile.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{profile.phone || 'Not set'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Role</p>
                <Badge variant="primary" className="capitalize">{profile.role?.replace('_', ' ')}</Badge>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Addresses</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowAddressForm(!showAddressForm)}>
              {showAddressForm ? 'Cancel' : 'Add Address'}
            </Button>
          </div>

          {showAddressForm && (
            <form onSubmit={addressForm.handleSubmit(onAddAddress)} className="grid sm:grid-cols-2 gap-4 mb-6 border-b pb-6">
              <Input label="Full Name" {...addressForm.register('fullName', { required: true })} />
              <Input label="Phone" {...addressForm.register('phone', { required: true })} />
              <div className="sm:col-span-2">
                <Input label="Street" {...addressForm.register('street', { required: true })} />
              </div>
              <Input label="City" {...addressForm.register('city', { required: true })} />
              <Input label="State" {...addressForm.register('state', { required: true })} />
              <Input label="Zip Code" {...addressForm.register('zipCode', { required: true })} />
              <Button type="submit">Save Address</Button>
            </form>
          )}

          <div className="space-y-4">
            {profile.addresses?.length === 0 ? (
              <p className="text-gray-500">No addresses saved</p>
            ) : (
              profile.addresses?.map((addr) => (
                <div key={addr._id} className="border border-gray-200 rounded-lg p-4 flex justify-between">
                  <div>
                    {addr.isDefault && <Badge variant="primary" className="mb-2">Default</Badge>}
                    <p className="font-medium">{addr.fullName}</p>
                    <p className="text-gray-600 text-sm">{addr.street}</p>
                    <p className="text-gray-600 text-sm">{addr.city}, {addr.state} {addr.zipCode}</p>
                    <p className="text-gray-600 text-sm">{addr.phone}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => onDeleteAddress(addr._id)}>Delete</Button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Security</h2>
            <Button variant="ghost" size="sm" onClick={() => setPasswordForm(!passwordForm)}>
              Change Password
            </Button>
          </div>

          {passwordForm && (
            <form onSubmit={passwordFormHook.handleSubmit(onChangePassword)} className="space-y-4">
              <Input label="Current Password" type="password" {...passwordFormHook.register('currentPassword', { required: true })} />
              <Input label="New Password" type="password" {...passwordFormHook.register('newPassword', { required: true, minLength: 6 })} />
              <Button type="submit">Update Password</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
