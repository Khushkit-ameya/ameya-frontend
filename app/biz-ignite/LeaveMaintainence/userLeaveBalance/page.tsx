"use client";
import BreadcrumbsNavBar from "@/components/common/BreadcrumbNav";
import Header from "@/components/common/Header";
import Subtitle from "@/components/common/SubTitle";
import Title from "@/components/common/Title";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useTheme } from "@/store/hooks";
import Sidebar from "@/components/common/Sidebar/Sidebar";
import { useCallback, useMemo, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { FaSlidersH } from "react-icons/fa";
import SimpleTable, { Column } from "@/components/common/DynamicTable";
import AdvancedFilter, { FilterCondition } from "../../Filter/AddFilter";
import { useGetLeaveTypeNamesQuery } from "@/store/api";

type LeaveRow = {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  [leaveName: string]: string | number | { usedDays?: number; remainingDays?: number } | undefined;
};

export default function Leave() {
  const { isDark, colors } = useTheme();
  const [openFilter, setOpenFilter] = useState(false);
  const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(null);
  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<FilterCondition[]>([]);
  const [advancedFilterParams, setAdvancedFilterParams] = useState<Record<string, string>>({});

  const { data: leaveDataResp } = useGetLeaveTypeNamesQuery({ advancedFilterParams }) as { data?: { data: any[] } };
  console.log("leaveDataResp", leaveDataResp);
  const { columns, rows } = useMemo(() => {
    if (!leaveDataResp?.data) return { columns: [], rows: [] };
    const leaveData = leaveDataResp?.data;

    const leaveNames = [...new Set(leaveData?.map((l: any) => l.leaveName))];

    const usersMap: Record<string, LeaveRow> = {};

    leaveData.forEach((leaveType: any) => {
      const { leaveName, usersLeaveRecords } = leaveType;
      usersLeaveRecords?.forEach((record: any) => {
        const userId = record.userId;
        if (!usersMap[userId]) {
          usersMap[userId] = {
            id: userId,
            name: `${record.companyUser.firstName} ${record.companyUser.lastName}`,
            role: record.companyUser.role || "—",
          };
        }
        usersMap[userId][leaveName] = {
          usedDays: record.usedDays,
          remainingDays: record.remainingDays,
        };
      });
    });

    const rows = Object.values(usersMap);

    const columns: Column<LeaveRow>[] = [
      {
        key: "name",
        label: "Name",
        center: true,
        sortable: false,
        render: (r) => (
          <div className="flex items-center gap-2 text-gray-700">
            {r.avatar && <img src={r.avatar} alt={r.name} className="w-7 h-7 rounded-full object-cover" />}
            <span>{r.name}</span>
          </div>
        ),
      },
      {
        key: "role",
        label: "Role",
        center: true,
        sortable: false,
      },
      ...leaveNames.map((ln: any) => ({
        key: ln,
        label: ln,
        center: true,
        render: (r: LeaveRow) => {
          const data = r[ln] as { usedDays?: number; remainingDays?: number } | undefined;
          if (!data) return <span className="text-gray-400">—</span>;
          return (
            <div className="flex flex-col text-sm gap-1 text-center">
              <span className="text-red-500 font-medium">Used: {data.usedDays}</span>
              <span className="text-green-600 font-medium">Remaining: {data.remainingDays}</span>
            </div>
          );
        },
      })),
    ];

    return { columns, rows };
  }, [leaveDataResp]);

  const handleAdvancedFilterClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchorEl(event.currentTarget);
    setOpenAdvancedFilter(true);
  }, []);

  const handleAdvancedFilterClose = useCallback(() => {
    setOpenFilter(false);
    setFilterAnchorEl(null);
  }, []);

  const handleApplyAdvancedFilters = useCallback((filters: FilterCondition[], queryParams: Record<string, string>) => {
    setAdvancedFilters(filters);
    setAdvancedFilterParams(queryParams);
  }, []);

  const subTitleBtn = [
    {
      icon: <FaSlidersH />,
      title: "Leave Filter",
      onClick: () => setOpenFilter(true),
      name: "Filters",
    },
    {
      icon: <BiSortAlt2 />,
      name: "Sort",
    },
  ];
       const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
            setFilterAnchorEl(event.currentTarget);
            setOpenFilter(true);
        };
  return (
    <ProtectedRoute>
      <div
        className="w-screen h-screen flex overflow-auto"
        style={{
          backgroundColor: isDark ? colors.dark.lightBg : colors.light.lightBg,
        }}
      >
        <Sidebar />
        <div className="flex-1 flex flex-col relative min-w-0 w-full">
          <Header />
          <div className="border-t-2 border-red-600 flex-1 m-1 overflow-auto flex flex-col relative">
            <div className="border-b-gray-400 border-b-[0.5px] px-5 py-1 h-fit">
              <BreadcrumbsNavBar />
            </div>

            <div
              className="mx-5 mt-5 px-3 py-2 rounded shadow h-fit"
              style={{ backgroundColor: isDark ? colors.dark.sidebar : undefined }}
            >
              <Title TitleObj={[]} name="User's Leave Balance" />
            </div>

            <div
              className="border border-gray-300 mx-5 mt-4 py-3 px-2 rounded flex justify-end h-fit"
              style={{ backgroundColor: isDark ? colors.dark.sidebar : undefined }}
            >
              <button
                onClick={handleFilterClick}
                className=" flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors cursor-pointer text-sm font-medium text-gray-700"
                title="Advanced Filters"
              ><FaSlidersH />Filters</button>
            </div>

            <SimpleTable columns={columns} items={rows} maxRowsBeforeScroll={4} />

            <AdvancedFilter
              modelType="userLeaveBalance"
              anchorEl={filterAnchorEl}
              open={openFilter}
              onClose={handleAdvancedFilterClose}
              onApplyFilters={handleApplyAdvancedFilters}
              initialFilters={advancedFilters}
              title="Advanced Project Filters"
            />
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
