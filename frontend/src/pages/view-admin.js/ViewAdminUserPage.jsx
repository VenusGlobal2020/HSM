import { UserCheck } from "lucide-react";
import RoleUserManager from "../../components/shared/RoleUserManager";

export default function ViewAdminUserPage() {
  return (
    <RoleUserManager
      icon={UserCheck}
      entityLabel="Nigrahni Officer"
      entityLabelPlural="Nigrahni Officers"
      createEndpoint="/view-admin/create"
      listEndpoint="/view-admin/get-view-admins"
    />
  );
}
