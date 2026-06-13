import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '../../api/employee.api';
import { useAuth } from '../../contexts/AuthContext';
import AddEmployeeModal from '../../components/employees/AddEmployeeModal';
import ChangePasswordModal from '../../components/employees/ChangePasswordModal';
import toast from 'react-hot-toast';

export default function AdminEmployees() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [changePwdId, setChangePwdId] = useState<string | null>(null);

  const { data: employees, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeApi.list,
  });

  const archiveMut = useMutation({
    mutationFn: employeeApi.archive,
    onSuccess: () => {
      toast.success('Employee archived');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Archive failed'),
  });

  const deleteMut = useMutation({
    mutationFn: employeeApi.delete,
    onSuccess: () => {
      toast.success('Employee deleted');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Delete failed'),
  });

  const handleArchive = (id: string) => {
    if (window.confirm('Are you sure you want to archive this employee?')) archiveMut.mutate(id);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to HARD DELETE this employee? This action cannot be undone.')) deleteMut.mutate(id);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Employee Management</h1>
        <button onClick={() => setIsAddOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
          + Add Employee
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-full"></div></td>
                  <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded w-16"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
                  <td className="px-6 py-4"></td>
                </tr>
              ))
            ) : (
              employees?.map((emp) => {
                const isSelf = user?.id === emp.id;
                return (
                  <tr key={emp.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{emp.name} {isSelf && '(You)'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{emp.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${emp.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${emp.isArchived ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {emp.isArchived ? 'Archived' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(emp.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button onClick={() => setChangePwdId(emp.id)} className="text-blue-600 hover:text-blue-900">Change Pwd</button>
                      <button onClick={() => handleArchive(emp.id)} disabled={isSelf || emp.isArchived} className="text-yellow-600 hover:text-yellow-900 disabled:opacity-30 disabled:cursor-not-allowed">Archive</button>
                      <button onClick={() => handleDelete(emp.id)} disabled={isSelf} className="text-red-600 hover:text-red-900 disabled:opacity-30 disabled:cursor-not-allowed">Delete</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AddEmployeeModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
      <ChangePasswordModal isOpen={!!changePwdId} targetId={changePwdId} onClose={() => setChangePwdId(null)} />
    </div>
  );
}
