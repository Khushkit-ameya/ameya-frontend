"use client";
import React, { JSX, useState, useEffect } from "react";
import { X, Calendar, Tag } from "lucide-react";
import ShiftNameSelector from "@/components/common/forms/ShiftNameSelector";
import { useGetUsersWithoutShiftsQuery } from '@/store/api_query/bizignite/shift.api'; // Adjust import path as needed

interface AssignShiftFormData {
  shiftName: string;
  startDate: string;
  endDate: string;
  assigneeUser: string;
}

interface AssignShiftFormProps {
  open: boolean;
  onClose: () => void;
  themeColor?: string;
  onSubmit: (data: {
    shiftName: string;
    startDate: string;
    endDate: string;
    assigneeUser: string;
  }) => void;
  shiftList: { label: string; value: string; }[];
}

const AssignShiftForm: React.FC<AssignShiftFormProps> = ({
  open,
  onClose,
  onSubmit,
  themeColor = "red",
  shiftList,
}) => {
  const [form, setForm] = useState<AssignShiftFormData>({
    shiftName: "",
    startDate: "",
    endDate: "",
    assigneeUser: "",
  });

  // Use the users without shifts API
  const { data: usersData, isLoading, error } = useGetUsersWithoutShiftsQuery(undefined, {
    skip: !open, // Only fetch when form is open
  });

  // Generate user list from API data
  const userList = usersData?.data?.map(user => ({
    label: `${user.firstName} ${user.middleName ? `${user.middleName} ` : ''}${user.lastName}`,
    value: user.id,
    email: user.user.email,
    status: user.status,
    role: user.role?.name,
    isActive: user.isActive,
  })) || [];

  // Set default dates when form opens
  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      setForm(prev => ({
        ...prev,
        startDate: today,
        endDate: nextWeek,
      }));
    }
  }, [open]);

  if (!open) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.shiftName || !form.startDate || !form.endDate || !form.assigneeUser) {
      alert("Please fill in all fields");
      return;
    }

    // Validate dates
    if (new Date(form.startDate) > new Date(form.endDate)) {
      alert("End date cannot be before start date");
      return;
    }

    onSubmit(form);
    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setForm({
      shiftName: "",
      startDate: "",
      endDate: "",
      assigneeUser: "",
    });
  };

  // Get selected user details for display
  const selectedUser = userList.find(user => user.value === form.assigneeUser);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className={`w-[650px] shadow-lg overflow-y-auto right-0 relative  
          bg-white text-gray-900  
          dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700
        `}>
        {/* Header */}
        <div className="flex justify-between items-center pt-2 pb-2 pl-4 pr-4 " style={{
          backgroundColor: "#656462", color: "white"
        }}>
          <h2 className="text-base font-semibold">Assign Shift</h2>
          <button
            onClick={onClose}
            className="cursor-pointer p-0.5 rounded-[3px] hover:bg-gray-100 dark:hover:bg-gray-800" style={{
              backgroundColor: "#ffffff", color: "#656462"
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Users Loading State */}
        {isLoading && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm text-blue-700">Loading available users...</span>
            </div>
          </div>
        )}

        {/* Users Error State */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-red-700">Failed to load users. Please try again.</span>
            </div>
          </div>
        )}

        {/* Users Stats */}
        {usersData?.meta && (
          <div className="mb-4 p-3 bg-green-50 rounded-lg">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="font-medium">Available Users:</span>
                <span className="ml-1 text-green-700">{usersData.meta.totalCount}</span>
              </div>
              <div>
                <span className="font-medium">Active:</span>
                <span className="ml-1 text-green-700">{usersData.meta.activeUsers}</span>
              </div>
            </div>
            {usersData.meta.note && (
              <p className="text-xs text-green-600 mt-1 italic">{usersData.meta.note}</p>
            )}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Shift Name */}
          <div className=" p-4 ">
            <div className=" p-6  rounded-[5px] border" style={{
              backgroundColor: "#f3f3f3",
            }}>
              <div className=" pb-5 ">
                <label className="block text-sm mb-1 font-medium">Shift Name</label>
                <ShiftNameSelector
                  value={form.shiftName}
                  onChange={(val) => setForm((prev) => ({ ...prev, shiftName: val }))}
                  shifts={shiftList}
                />
              </div>

              {/* Start / End Date */}
              <div className="flex gap-3 pb-5 ">
                <div className="flex-1">
                  <label className="block text-sm mb-1 font-medium">Start Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full text-sm border rounded p-2 bg-white dark:bg-gray-800 dark:border-gray-600 focus:outline-none appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0"
                      required
                    />
                    <Calendar
                      size={16}
                      className="absolute right-3 top-3 text-red-500 pointer-events-none cursor-pointer"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm mb-1 font-medium">End Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      onChange={handleChange}
                      min={form.startDate || new Date().toISOString().split('T')[0]}
                      className="w-full text-sm border rounded p-2 bg-white dark:bg-gray-800 dark:border-gray-600 focus:outline-none appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0"
                      required
                    />
                    <Calendar
                      size={16}
                      className="absolute right-3 top-3 text-red-500 pointer-events-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Assignee User */}
              <div className=" pb-5 ">
                <label className="block text-sm mb-1 font-medium">Assignee User</label>
                <select
                  name="assigneeUser"
                  value={form.assigneeUser}
                  onChange={handleChange}
                  disabled={isLoading || userList.length === 0}
                  className="w-full text-sm border rounded p-2 bg-white dark:bg-gray-800 dark:border-gray-600 focus:outline-none cursor-pointer"
                  required
                >
                  <option value="">{isLoading ? "Loading users..." : userList.length === 0 ? "No users available" : "Select User"}</option>
                  {userList.map((user) => (
                    <option key={user.value} value={user.value}>
                      {user.label} ({user.email}) {user.role && `- ${user.role}`}
                    </option>
                  ))}
                </select>

                {/* Selected User Details */}
                {selectedUser && (
                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">Selected:</span>
                      <span>{selectedUser.label}</span>
                      <span className={`px-1.5 py-0.5 rounded-full text-xs ${selectedUser.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                        }`}>
                        {selectedUser.status}
                      </span>
                      {selectedUser.role && (
                        <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded-full text-xs ">
                          {selectedUser.role}
                        </span>
                      )}
                    </div>
                    <div className="text-gray-600 mt-1">{selectedUser.email}</div>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex gap-2 mt-6 justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="border px-6 py-1 text-base rounded hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer" style={ {  color: "#88898a", borderColor: "#88898a" } }
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || userList.length === 0}
                  className="px-6 py-1 text-base rounded text-white cursor-pointer" style={{ backgroundColor: '#b61f21', color: '#ffffff' }}
                >
                  {isLoading ? "Assigning..." : "Assign Shift"}
                </button>
                
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignShiftForm;