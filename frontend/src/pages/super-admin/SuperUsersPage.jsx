import { Shield } from "lucide-react";
import RoleUserManager from "../../components/shared/RoleUserManager";

export default function SuperUsersPage() {
  return (
    <RoleUserManager
      icon={Shield}
      entityLabel="Base Admin"
      entityLabelPlural="Base Admins"
      createEndpoint="/base-admin/create"
      listEndpoint="/super-admin/get-all-users"
      passwordChange={{ endpoint: "/super-admin/change-user-password", idField: "userId" }}
    />
  );
}
