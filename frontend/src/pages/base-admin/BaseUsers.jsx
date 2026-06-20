import { Users } from "lucide-react";
import RoleUserManager from "../../components/shared/RoleUserManager";

export default function BaseUsersPage() {
  return (
    <RoleUserManager
      icon={Users}
      entityLabel="Admin"
      entityLabelPlural="Admins"
      createEndpoint="/admin/create"
      listEndpoint="/base-admin/get-all-users"
    />
  );
}
