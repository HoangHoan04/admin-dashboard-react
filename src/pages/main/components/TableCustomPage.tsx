import { useState } from "react";
import TableCustom, { type TableColumn, type RowAction, type TableAction } from "@/components/common/TableCustom";
import ActionLog from "@/components/common/ActionLog";
import { Plus, Trash2, Edit, History } from "lucide-react";

interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  status: boolean;
  department: string;
  salary: number;
  joinedDate: string;
}

const mockData: UserRecord[] = [
  { id: 1, name: "Nguyễn Văn An", email: "an.nguyen@company.com", role: "Quản trị viên", status: true, department: "IT", salary: 25000000, joinedDate: "2023-01-15" },
  { id: 2, name: "Trần Thị Bình", email: "binh.tran@company.com", role: "Trưởng phòng", status: true, department: "Nhân sự", salary: 20000000, joinedDate: "2023-03-20" },
  { id: 3, name: "Lê Hoàng Cường", email: "cuong.le@company.com", role: "Kỹ sư phần mềm", status: true, department: "IT", salary: 18000000, joinedDate: "2023-06-10" },
  { id: 4, name: "Phạm Thị Dung", email: "dung.pham@company.com", role: "Chuyên viên tuyển dụng", status: false, department: "Nhân sự", salary: 12000000, joinedDate: "2023-08-01" },
  { id: 5, name: "Hoàng Minh Đức", email: "duc.hoang@company.com", role: "Kế toán tổng hợp", status: true, department: "Tài chính", salary: 15000000, joinedDate: "2023-09-12" },
  { id: 6, name: "Vũ Thị Hoa", email: "hoa.vu@company.com", role: "Chuyên viên Marketing", status: true, department: "Marketing", salary: 14000000, joinedDate: "2024-01-05" },
  { id: 7, name: "Đặng Quang Huy", email: "huy.dang@company.com", role: "Kỹ sư DevOps", status: true, department: "IT", salary: 22000000, joinedDate: "2024-02-18" },
  { id: 8, name: "Bùi Thu Trang", email: "trang.bui@company.com", role: "Designer", status: true, department: "Sản phẩm", salary: 16000000, joinedDate: "2024-04-10" },
];

export default function TableCustomPage() {
  const [data, setData] = useState<UserRecord[]>(mockData);
  const [loading, setLoading] = useState(false);
  const [showLogDrawer, setShowLogDrawer] = useState(false);

  const columns: TableColumn<UserRecord>[] = [
    { field: "id", header: "ID", width: 70, sortable: true, align: "center" },
    { field: "name", header: "Họ và tên", sortable: true, filter: true },
    { field: "email", header: "Email", sortable: true, filter: true },
    {
      field: "role",
      header: "Chức vụ",
      sortable: true,
      type: "badge",
    },
    { field: "department", header: "Phòng ban", sortable: true, filter: true },
    {
      field: "salary",
      header: "Mức lương",
      sortable: true,
      align: "right",
      render: (val: number) =>
        new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val),
    },
    { field: "status", header: "Trạng thái", sortable: true, type: "boolean", align: "center" },
    { field: "joinedDate", header: "Ngày vào làm", sortable: true, align: "center" },
  ];

  const toolbarActions: TableAction[] = [
    {
      key: "create",
      label: "Thêm mới",
      icon: <Plus size={14} />,
      severity: "success",
      onClick: () => alert("Mở form thêm mới nhân sự"),
    },
    {
      key: "delete-batch",
      label: "Xóa đã chọn",
      icon: <Trash2 size={14} />,
      severity: "danger",
      onClick: () => alert("Thực hiện xóa hàng loạt"),
    },
    {
      key: "history",
      label: "Lịch sử thao tác",
      icon: <History size={14} />,
      severity: "info",
      onClick: () => setShowLogDrawer(!showLogDrawer),
    },
  ];

  const rowActions: RowAction<UserRecord>[] = [
    {
      key: "edit",
      tooltip: "Chỉnh sửa",
      icon: <Edit size={14} />,
      severity: "warning",
      onClick: (row) => alert(`Chỉnh sửa: ${row.name}`),
    },
    {
      key: "delete",
      tooltip: "Xóa",
      icon: <Trash2 size={14} />,
      severity: "danger",
      onClick: (row) => {
        if (confirm(`Bạn có chắc muốn xóa ${row.name}?`)) {
          setData((prev) => prev.filter((item) => item.id !== row.id));
        }
      },
    },
  ];

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Table Custom Component
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Component bảng dữ liệu nâng cao hỗ trợ phân trang, sắp xếp, lọc cột, ẩn hiện cột, thay đổi độ rộng dòng và xuất dữ liệu.
        </p>
      </div>

      <TableCustom
        id="demo-user-table"
        data={data}
        columns={columns}
        loading={loading}
        enableSelection={true}
        showIndexList={true}
        toolbarActions={toolbarActions}
        rowActions={rowActions}
        onRefresh={handleRefresh}
        stripedRows={true}
      />

      {showLogDrawer && (
        <div className="mt-6">
          <ActionLog entityName="User" onRefresh={() => {}} />
        </div>
      )}
    </div>
  );
}
