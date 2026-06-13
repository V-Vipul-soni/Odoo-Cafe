import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { useMutation } from '@tanstack/react-query';
import { employeeApi } from '../../api/employee.api';
import toast from 'react-hot-toast';

export default function ChangePasswordModal({ isOpen, onClose, targetId }: { isOpen: boolean; onClose: () => void; targetId: string | null }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (pwd: string) => employeeApi.changePassword(targetId!, pwd),
    onSuccess: () => {
      toast.success('Password updated successfully');
      setNewPassword('');
      setConfirmPassword('');
      setFieldErrors({});
      onClose();
    },
    onError: (error: any) => {
      if (error.response?.data?.fields) {
        setFieldErrors(error.response.data.fields);
      } else {
        toast.error(error.response?.data?.message || 'Failed to update password');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    mutation.mutate(newPassword);
  };

  if (!isOpen || !targetId) return null;

  return (
    <Modal title="Change Password" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">New Password</label>
          <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 block w-full rounded border p-2" />
          {fieldErrors.newPassword && <p className="text-red-500 text-xs mt-1">{fieldErrors.newPassword}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
          <input required type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 block w-full rounded border p-2" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="rounded border px-4 py-2 text-sm font-medium">Cancel</button>
          <button type="submit" disabled={mutation.isPending} className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            {mutation.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
