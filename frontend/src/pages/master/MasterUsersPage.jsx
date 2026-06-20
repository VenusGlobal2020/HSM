import { ShieldCheck } from "lucide-react";
import RoleUserManager from "../../components/shared/RoleUserManager";

export default function MasterUsersPage() {
  return (
    <RoleUserManager
      icon={ShieldCheck}
      entityLabel="Super Admin"
      entityLabelPlural="Super Admins"
      createEndpoint="/super-admin/create"
      listEndpoint="/super-admin/get-all"
      showExpiry
      passwordChange={{ endpoint: "/super-admin/change-password", idField: "superAdminId" }}
    />
  );
}
