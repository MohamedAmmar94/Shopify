import { Admin, Resource, useGetIdentity } from "react-admin";
import { Card, CardContent, Typography } from "@mui/material";
import { authProvider } from "./providers/authProvider.js";
import { ADMIN_BASE_PATH } from "./config.js";
import { useEffect } from "react";
import CategoryIcon from "@mui/icons-material/Category";
import { dataProvider } from "./providers/dataProvider.js";
import { CategoryList } from "./resources/categories/CategoryList.jsx";
import { ProductList } from "./resources/products/ProductList.jsx";
import {
  ProductEdit,
  ProductCreate,
} from "./resources/products/ProductEdit.jsx";
import {
  CategoryCreate,
  CategoryEdit,
} from "./resources/categories/CategoryEdit.jsx";

// const dataProvider = {};

function Dashboard() {
  console.log(useGetIdentity());
  const { data: admin } = useGetIdentity();

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h5">Welcome {admin?.fullName}</Typography>
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  useEffect(() => {
    // console.log("AdminPage render");
  }, []);
  return (
    <Admin
      title="Shop Admin"
      basename={ADMIN_BASE_PATH}
      dataProvider={dataProvider}
      authProvider={authProvider} // أنت مررت الـ authProvider لـ React Admin
      dashboard={Dashboard}
      disableTelemetry
    >
      <Resource
        name="categories"
        list={CategoryList}
        create={CategoryCreate}
        edit={CategoryEdit}
        icon={CategoryIcon}
        recordRepresentation="name"
      />
      <Resource
        name="products"
        list={ProductList}
        create={ProductCreate}
        edit={ProductEdit}
        // icon={ProductIcon}
        recordRepresentation="name"
      />
    </Admin>
  );
  // return <h1>Admin Page Works!</h1>;
}
