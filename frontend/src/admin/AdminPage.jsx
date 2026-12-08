import { Admin, Resource, useGetIdentity } from "react-admin";
import { Card, CardContent, Typography } from "@mui/material";
import { authProvider } from "./providers/authProvider.js";

const dataProvider = {};

function Dashboard() {
  const { data: admin } = useGetIdentity();

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h5">Welcome {admin?.fullName}</Typography>
      </CardContent>
    </Card>
  );
}

function CategoriesPlaceholder() {
  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>Categories are coming in the next step.</CardContent>
    </Card>
  );
}

export default function AdminPage() {
  console.log("AdminPage render");
  return (
    <Admin
      title="Shop Admin"
      dataProvider={dataProvider}
      authProvider={authProvider}
      dashboard={Dashboard}
      disableTelemetry
    >
      <Resource name="categories" list={CategoriesPlaceholder} />
    </Admin>
  );
  // return <h1>Admin Page Works!</h1>;
}
