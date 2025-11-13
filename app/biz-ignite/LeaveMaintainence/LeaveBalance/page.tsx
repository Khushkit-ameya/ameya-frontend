"use client"
import BreadcrumbsNavBar from "@/components/common/BreadcrumbNav";
import Header from "@/components/common/Header";
import Bar from "@/components/common/PaginationBar";
import Subtitle from "@/components/common/SubTitle";
import Title from "@/components/common/Title";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useTheme } from "@/store/hooks";
import Sidebar from "@/components/common/Sidebar/Sidebar";
import { useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { FaSlidersH } from "react-icons/fa";
import { FiPlus } from "react-icons/fi";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import LeaveDashboard from "@/components/BizIgnite/Leave/LeaveDetails";
import { FilterCondition } from "../../Filter/AddFilter";

export default function Leave() {

    const { isDark, colors } = useTheme();
    const [openFilter, setOpenFilter] = useState(false);
    const [activeTab, setActiveTab] = useState<"leave" | "balance" | "type">("leave");
    const [leaves, setLeaves] = useState<string[]>([]);

    // Advanced filter state
        const [advancedFilters, setAdvancedFilters] = useState<FilterCondition[]>([]);
        const [advancedFilterParams, setAdvancedFilterParams] = useState<Record<string, string>>({});
        const [filterAnchorEl, setFilterAnchorEl] = useState<HTMLElement | null>(null);
        // const [filterItems,setFilteredItems]=useState<LeaveRow[]>([]);
    
    const LeaveTitleBtn = [
        {
            name: "Export",
            icon: <PiMicrosoftExcelLogoFill />,
            onClick: () => console.log("Export clicked")
        },
       
    ]

    const subTitleBtn = [
        {
            name: "search",
            icon: " "
        },
        {
            icon: <FaSlidersH />,
            title: "Leave Filter",
            onClick: () => setOpenFilter(true),
            name: "Filters"
        },
        {
            icon: <BiSortAlt2 />,
            name: "Sort"
        },

    ]

    return (
        <ProtectedRoute >
            <div className="w-screen h-screen flex overflow-auto  " style={{
                backgroundColor: isDark ? colors.dark.lightBg : colors.light.lightBg,
            }}>
                <Sidebar />
                <div className="flex-1 flex flex-col relative min-w-0 w-full">
                    <Header />
                    <div className='border-t-2 border-b-2 border-l-2 border-red-600 flex-1 m-1 overflow-auto flex flex-col relative' style={{ scrollbarWidth: "none" }}>
                        <div className=' border-b-gray-400 border-b-[0.5px] px-5 py-1 h-fit' style={{ borderBottomColor: isDark ? colors.dark.text : undefined }}>
                            <BreadcrumbsNavBar />
                        </div>

                        <div
                            className='mx-5 mt-5 px-3 py-2 rounded shadow bg-[#656462] h-fit'
                            style={{
                                backgroundColor: isDark ? colors.dark.sidebar : undefined
                            }}
                        >
                            <Title TitleObj={LeaveTitleBtn} name="Leave Balance" />
                        </div>

                        <div className='bg-[#f8f8f2] border border-gray-300 mx-5 mt-4 py-3 px-2 rounded flex justify-end h-fit' style={{
                            backgroundColor: isDark ? colors.dark.sidebar : undefined
                        }}>
                            {/* comment for build error */}
                            <Subtitle
                                subtitleObj={subTitleBtn}
                                action={openFilter}
                                onClose={() => setOpenFilter(false)}
                            />
                        </div>

                        {/* <div className='mx-5 mt-6 py-2 px-2 rounded flex h-fit'>
                            <Bar total="30" />
                        </div> */}

                         <div>
                          <LeaveDashboard/>
                          </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    )
}