"use client";
import React, { useState, useEffect } from "react";
import { FiPlus } from "react-icons/fi";
import { Trash2, Edit, Tag } from "lucide-react";
import Sidebar from "@/components/common/Sidebar/Sidebar";
import Header from "@/components/common/Header";
import BreadcrumbsNavbar from "@/components/common/BreadcrumbNav";
import Title from "@/components/Project/ProjectTitle";
import CreateShift from "@/components/common/forms/CreateShift";
import { useTheme } from "@/store/hooks";
import AssignShiftForm from "@/components/common/forms/AssignShiftForm";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";
import { useDispatch_ } from '@/store';
import {
  shiftApi,
  ShiftAttribute,
  ShiftAttributeAssignment,
  CreateShiftDto,
  UpdateShiftDto,
  AssignShiftDto
} from '@/store/api_query/bizignite/shift.api';
import { toast } from "react-toastify";

interface ApiShift {
  id: string;
  shiftAttributes: ShiftAttribute[];
}

type Shift = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakDuration: string;
  gracePeriodMinutes: string;
  assignedUser?: { id: string; name: string; email: string; assignmentId: string; }[];
  shiftAttributeId?: string;
};

export default function ShiftPage() {
  const { isDark, colors } = useTheme();
  const dispatch = useDispatch_();

  // State management
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editShift, setEditShift] = useState<Shift | null>(null);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteType, setDeleteType] = useState<'shift' | 'assignment'>('shift');
  const [assignmentToDelete, setAssignmentToDelete] = useState<{ assignmentId: string, shiftId: string } | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // RTK Query hooks
  const [createShiftMutation] = shiftApi.useCreateShiftMutation();
  const [updateShiftMutation] = shiftApi.useUpdateShiftMutation();
  const [deleteShiftMutation] = shiftApi.useDeleteShiftMutation();
  const [assignShiftMutation] = shiftApi.useAssignShiftMutation();
  const [deleteShiftAssignmentMutation] = shiftApi.useDeleteShiftAssignmentMutation();

  // Load shifts on component 
  useEffect(() => {
    loadShifts();
  }, []);

  const loadShifts = async () => {
    setLoading(true);
    try {
      console.log("Loading shifts...");

      const result = await dispatch(
        shiftApi.endpoints.getAllShifts.initiate({})
      ).unwrap();

      console.log("Shifts API Response:", result);

      if (result?.data) {
        const transformedShifts = result.data.flatMap((apiShift: ApiShift) => {
          if (!apiShift.shiftAttributes || !Array.isArray(apiShift.shiftAttributes)) {
            console.warn("Shift missing shiftAttributes:", apiShift);
            return [];
          }

          return apiShift.shiftAttributes.map((attr: ShiftAttribute) => ({
            id: apiShift.id,
            shiftAttributeId: attr.id,
            name: attr.shiftName,
            startTime: attr.startTime ? new Date(attr.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A",
            endTime: attr.endTime ? new Date(attr.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A",
            breakDuration: attr.breakDuration ? `${attr.breakDuration} Minutes` : "0 Minutes",
            gracePeriodMinutes: attr.gracePeriodMinutes ? `${attr.gracePeriodMinutes} Minutes` : "0 Minutes",
            assignedUser: attr.assignments?.map((assignment: ShiftAttributeAssignment) => ({
              id: assignment.assignedUserId,
              name: assignment.assignedUser?.user?.email?.split('@')[0] || `User ${assignment.assignedUserId}`,
              email: assignment.assignedUser?.user?.email || '',
              assignmentId: assignment.id
            })) || []
          }));
        });

        console.log("Transformed shifts:", transformedShifts);
        setShifts(transformedShifts);
      } else {
        console.warn("No data in response, setting empty shifts");
        setShifts([]);
      }
    } catch (error: unknown) {
      console.error("Error loading shifts:", error);
      toast.error("Failed to load shifts. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignShift = () => setShowAssignForm(true);

  // Dynamic shift list for dropdown - ensure it has proper IDs
  const dynamicShiftList = shifts.map((s) => ({
    label: s.name,
    value: s.shiftAttributeId || s.id,
    icon: <Tag className="w-4 h-4 text-gray-500" />,
  }));

  // Add this to debug your shift list
  console.log("Available shifts for assignment:", dynamicShiftList);

  const handleCreateShift = () => {
    setShowCreateForm(true);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.shift-popup-content') && !target.closest('.shift-user-count')) {
        setActiveShift(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Create or Update Shift
  const handleShiftSubmit = async (data: {
    id?: string;
    shiftName: string;
    startTime: string;
    endTime: string;
    breakDuration: number;
    gracePeriodMinutes: number;
  }) => {
    setCreateLoading(true);
    try {
      console.log("Creating/updating shift with data:", data);

      const today = new Date().toISOString().split('T')[0];

      // Convert numbers to strings to match the DTO types
      const shiftData: CreateShiftDto = {
        shiftAttributes: [
          {
            shiftName: data.shiftName,
            startTime: `${today}T${data.startTime}`,
            endTime: `${today}T${data.endTime}`,
            breakDuration: data.breakDuration.toString(), // Convert to string
            gracePeriodMinutes: data.gracePeriodMinutes.toString(), // Convert to string
            description: `${data.shiftName} shift`,
            color: "#3B82F6"
          }
        ]
      };

      let result;
      if (data.id) {
        const updateData: UpdateShiftDto = {
          shiftAttributes: [
            {
              shiftName: data.shiftName,
              startTime: `${today}T${data.startTime}`,
              endTime: `${today}T${data.endTime}`,
              breakDuration: data.breakDuration.toString(), // Convert to string
              gracePeriodMinutes: data.gracePeriodMinutes.toString(), // Convert to string
              description: `${data.shiftName} shift`,
              color: "#3B82F6"
            }
          ]
        };

        result = await dispatch(
          shiftApi.endpoints.updateShift.initiate({
            id: data.id,
            updateData: updateData
          })
        ).unwrap();
        console.log("Shift updated successfully:", result);
      } else {
        result = await dispatch(
          shiftApi.endpoints.createShift.initiate(shiftData)
        ).unwrap();
        console.log("Shift created successfully:", result);
      }

      setShowCreateForm(false);
      setEditShift(null);
      await loadShifts();

    } catch (error: unknown) {
      console.error("Error creating/updating shift:", error);
      toast.error(`Failed to ${data.id ? 'update' : 'create'} shift`);
    } finally {
      setCreateLoading(false);
    }
  };

  // Assign Shift function
  const handleAssignSubmit = async (data: {
    shiftName: string;
    startDate: string;
    endDate: string;
    assigneeUser: string;
  }) => {
    setCreateLoading(true);
    try {
      console.log("Assigning shift with data:", data);
      console.log("Available shifts:", dynamicShiftList);

      // Validate that we have shifts available
      if (dynamicShiftList.length === 0) {
        toast.error("No shifts available for assignment. Please create a shift first.");
        return;
      }

      // Find the actual shift attribute ID
      const selectedShift = dynamicShiftList.find(shift => shift.label === data.shiftName);

      if (!selectedShift) {
        toast.error(`Error: Shift "${data.shiftName}" not found in available shifts.`);
        return;
      }

      if (!selectedShift.value) {
        toast.error("Error: Invalid shift ID. Please select a different shift.");
        return;
      }

      console.log("Selected shift details:", selectedShift);

      // Find the existing shift to get current assignments
      const existingShift = shifts.find(s => s.shiftAttributeId === selectedShift.value);
      const existingUserIds = existingShift?.assignedUser?.map(user => user.id) || [];

      // Combine existing users with new user (avoid duplicates)
      const allUserIds = [...new Set([...existingUserIds, data.assigneeUser])];

      console.log("User assignment:", {
        existingUsers: existingUserIds,
        newUser: data.assigneeUser,
        allUsers: allUserIds
      });

      const assignData: AssignShiftDto = {
        shiftAttributeId: selectedShift.value,
        assignedUserIds: allUserIds // Send ALL users (existing + new)
      };

      console.log("Sending assignment data:", assignData);

      const result = await assignShiftMutation(assignData).unwrap();
      console.log("Shift assignment successful:", result);

      await loadShifts();
      setShowAssignForm(false);
      toast.success("User added to shift successfully!");

    } catch (error: any) {
      console.error("Error assigning shift:", error);

      // More specific error handling
      if (error.status === 404) {
        if (error.data?.message?.includes("Shift attribute")) {
          toast.error("Error: The selected shift was not found. It may have been deleted.");
        } else {
          toast.error("Error: Resource not found. Please refresh the page and try again.");
        }
      } else if (error.status === 400) {
        toast.error("Error: Invalid request. Please check your input data.");
      } else if (error.data?.message) {
        toast.error(`Failed to assign shift: ${error.data.message}`);
      } else {
        toast.error("Failed to assign shift. Please check your connection and try again.");
      }
    }finally {
      setCreateLoading(false);
    }
  };

  const handleEdit = (shift: Shift) => {
    const convertTo24Hour = (timeString: string) => {
      const [time, modifier] = timeString.split(' ');
      let [hours, minutes] = time.split(':');

      if (modifier === 'PM' && hours !== '12') {
        hours = (parseInt(hours, 10) + 12).toString();
      } else if (modifier === 'AM' && hours === '12') {
        hours = '00';
      }

      return `${hours.padStart(2, '0')}:${minutes}`;
    };

    setEditShift({
      ...shift,
      startTime: shift.startTime.includes('AM') || shift.startTime.includes('PM')
        ? convertTo24Hour(shift.startTime)
        : shift.startTime,
      endTime: shift.endTime.includes('AM') || shift.endTime.includes('PM')
        ? convertTo24Hour(shift.endTime)
        : shift.endTime
    });
    setShowCreateForm(true);
  };

  // Remove user from shift
  const handleRemoveUser = (shiftId: string, assignmentId: string) => {
    if (!assignmentId) {
      console.error("No assignment ID provided");
      toast.error("Error: Assignment ID is missing");
      return;
    }
    setAssignmentToDelete({ assignmentId, shiftId });
    setDeleteType('assignment');
    setShowDeleteModal(true);
  };

  // Delete Shift function
  const handleDeleteShift = async (shiftId: string) => {
    try {
      console.log("Deleting shift with ID:", shiftId);
      setActionLoading(shiftId);

      await deleteShiftMutation(shiftId).unwrap();
      console.log("Shift deleted successfully");
      await loadShifts();

    } catch (error: unknown) {
      console.error("Error deleting shift:", error);
      toast.error("Failed to delete shift");
    } finally {
      setActionLoading(null);
    }
  };

  // Delete Assignment function
  const handleDeleteAssignment = async (assignmentId: string) => {
    try {
      await deleteShiftAssignmentMutation(assignmentId).unwrap();
      console.log("Assignment deleted successfully");
      await loadShifts();
    } catch (error: unknown) {
      console.error("Error deleting assignment:", error);
      throw error;
    }
  };

  // Confirm Delete function
  const handleConfirmDelete = async () => {
    if (!shiftToDelete && !assignmentToDelete) {
      return;
    }

    try {
      if (deleteType === 'shift' && shiftToDelete) {
        await handleDeleteShift(shiftToDelete);
      } else if (deleteType === 'assignment' && assignmentToDelete) {
        await handleDeleteAssignment(assignmentToDelete.assignmentId);
      }

      toast.success(`${deleteType === 'shift' ? 'Shift' : 'User assignment'} deleted successfully!`);

    } catch (error) {
      console.error("Error during deletion:", error);
      toast.error(`Failed to delete ${deleteType === 'shift' ? 'shift' : 'assignment'}`);
    } finally {
      setShowDeleteModal(false);
      setShiftToDelete(null);
      setAssignmentToDelete(null);
      setActiveShift(null);
    }
  };

  const projectTitleBtn = [
    {
      name: "Create Shift",
      icon: <FiPlus />,
      onClick: () => handleCreateShift()
    },
    {
      name: "Assign Shift",
      icon: <FiPlus />,
      onClick: () => handleAssignShift()
    },
  ];

  // Full screen loading state for initial load
  if (loading) {
    return (
      <div className="w-screen h-screen overflow-hidden flex" style={{ backgroundColor: isDark ? colors.dark.lightBg : colors.light.lightBg }}>
        <Sidebar />
        <div className="flex-1 flex flex-col relative min-w-0 w-full">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              <div className="text-lg">Loading shifts...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-screen h-screen overflow-hidden flex"
      style={{ backgroundColor: isDark ? colors.dark.lightBg : colors.light.lightBg }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0 w-full">
        <Header />

        {/* Overlay loading for create operation */}
        {createLoading && (
          <div className="absolute inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50">
            <div className="flex flex-col items-center gap-4 bg-white p-6 rounded-lg shadow-lg">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <div className="text-lg">Loading...</div>
            </div>
          </div>
        )}

        <div className='border-t-2 border-b-2 border-l-2 border-red-600 flex-1 m-1 overflow-hidden flex flex-col relative'>
          <div className=' border-b-gray-400 border-b-[0.5px] px-5 py-1 h-fit' style={{ borderBottomColor: isDark ? colors.dark.text : undefined }}>
            <BreadcrumbsNavbar />
          </div>
          <div
            className='mx-5 mt-5 px-3 py-2 rounded shadow bg-black h-fit'
            style={{
              backgroundColor: isDark ? colors.dark.sidebar : undefined
            }}
          >
            <Title projectTitleObj={projectTitleBtn} name="Shift" />
          </div>

          {/* CreateShift Modal */}
          <CreateShift
            open={showCreateForm}
            onClose={() => {
              setShowCreateForm(false);
              setEditShift(null);
            }}
            initialValues={editShift ? {
              id: editShift.id,
              shiftName: editShift.name,
              startTime: editShift.startTime,
              endTime: editShift.endTime,
              breakDuration: parseInt(editShift.breakDuration),
              gracePeriodMinutes: parseInt(editShift.gracePeriodMinutes),
              breakTime: parseInt(editShift.breakDuration),
              gracePeriod: parseInt(editShift.gracePeriodMinutes),
            } : undefined}
            onSubmit={handleShiftSubmit}
          />

          {/* Assign Shift Modal */}
          <AssignShiftForm
            open={showAssignForm}
            onClose={() => setShowAssignForm(false)}
            onSubmit={handleAssignSubmit}
            shiftList={dynamicShiftList}
          />

          {/* Delete Confirmation Modal */}
          <DeleteConfirmation
            open={showDeleteModal}
            onClose={() => {
              setShowDeleteModal(false);
              setShiftToDelete(null);
              setAssignmentToDelete(null);
            }}
            onConfirm={handleConfirmDelete}
          />

          <div className="p-5">
            {shifts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No shifts found. Create your first shift to get started.
              </div>
            ) : (
              <table className="min-w-full text-left border-collapse shadow-sm">
                <thead>
                  <tr style={{ backgroundColor: "#656462", color: "white" }}>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">Shift Name</th>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">Start Time</th>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">End Time</th>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">Break Time</th>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">Grace Period</th>
                    <th className="px-3 border-r border-gray-300 text-sm h-[35px]">Assigned Users</th>
                    <th className="px-3 text-center h-[35px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shifts.map((s, i) => (
                    <tr
                      key={`${s.id}-${s.shiftAttributeId}`}
                      className={`
                        ${i % 2 === 0 ? "bg-white" : "bg-blue-50"}
                        hover:bg-gray-100 text-gray-800 transition-colors duration-150
                      `}
                      style={{ borderBottom: "1px solid #e5e7eb" }}
                    >
                      {/* Shift Name */}
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm capitalize">
                        <span
                          className={`px-3 border rounded text-sm font-semibold`}
                          style={{
                            ...(s.name.toLowerCase().includes("day")
                              ? {
                                backgroundColor: "#fff7e6",
                                borderColor: "#f5d48a",
                                color: "#d48a00",
                              }
                              : s.name.toLowerCase().includes("night")
                                ? {
                                  backgroundColor: "#e6f2ff",
                                  borderColor: "#8ec7f7",
                                  color: "#0070d4",
                                }
                                : {
                                  backgroundColor: "#f5f5f5",
                                  borderColor: "#d1d5db",
                                  color: "#374151",
                                }),
                          }}
                        >
                          {s.name}
                        </span>
                      </td>
                      {/* Other Columns */}
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm">{s.startTime}</td>
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm">{s.endTime}</td>
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm">{s.breakDuration}</td>
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm">{s.gracePeriodMinutes}</td>
                      <td className="px-3 h-[30px] border-r border-gray-300 text-sm relative">
                        <span
                          className="cursor-pointer hover:text-blue-600 transition-colors shift-user-count"
                          onClick={() => {
                            if (activeShift?.id === s.id && activeShift?.shiftAttributeId === s.shiftAttributeId) {
                              setActiveShift(null);
                            } else {
                              setActiveShift(s);
                            }
                          }}
                        >
                          {s.assignedUser && s.assignedUser.length > 0
                            ? `${s.assignedUser.length} User${s.assignedUser.length > 1 ? "s" : ""}`
                            : "No Users"}
                        </span>

                        {/* Inline Popup */}
                        {activeShift?.id === s.id && activeShift?.shiftAttributeId === s.shiftAttributeId && (
                          <div className="absolute left-0 mt-1 w-72 bg-white border shadow-lg rounded z-10 p-3 shift-popup-content">
                            <div className="flex justify-between items-center mb-2">
                              <div className="text-sm font-semibold">Assigned Users</div>
                              <button
                                onClick={() => setActiveShift(null)}
                                className="text-gray-500 hover:text-gray-700 text-sm cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>
                            {s.assignedUser && s.assignedUser.length > 0 ? (
                              <ul className="space-y-2 max-h-48 overflow-auto">
                                {s.assignedUser.map((u) => (
                                  <li
                                    key={u.id}
                                    className="flex justify-between items-center border px-2 py-1 rounded"
                                  >
                                    <div>
                                      <div className="font-medium">{u.name}</div>
                                      <div className="text-xs text-gray-500">{u.email}</div>
                                    </div>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        u.assignmentId && handleRemoveUser(s.id, u.assignmentId);
                                      }}
                                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                                      title="Remove user"
                                      disabled={!u.assignmentId}
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-gray-500 text-sm">No users assigned to this shift.</p>
                            )}
                          </div>
                        )}
                      </td>
                      {/* Action Buttons */}
                      <td className="px-3 h-[30px] text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => {
                              setShiftToDelete(s.id);
                              setDeleteType('shift');
                              setShowDeleteModal(true);
                            }}
                            className="p-1 rounded hover:bg-gray-50 cursor-pointer text-gray-500 transition-colors"
                            title="Delete Shift"
                            disabled={actionLoading === s.id}
                          >
                            {actionLoading === s.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>

                          {/* <button
                            onClick={() => handleEdit(s)}
                            title="Edit Shift"
                            className="p-1 rounded hover:bg-gray-50 cursor-pointer text-gray-500 transition-colors"
                          >
                            <Edit size={16} />
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}