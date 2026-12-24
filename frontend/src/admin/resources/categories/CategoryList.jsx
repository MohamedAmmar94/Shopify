import {
  BooleanField,
  // Datagrid,
  DateField,
  List,
  // ListGuesser,
  NullableBooleanInput,
  ReferenceField,
  TextField,
  TextInput,
  useRecordContext,
  BulkDeleteButton,
  // BulkExportButton,
  DataTable,
} from "react-admin";

function Thumb() {
  const record = useRecordContext();
  const image = record?.images?.[0];
  if (!image) return null;
  return (
    <img
      src={image.url}
      alt={image.alt ?? ""}
      style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 6 }}
    />
  );
}

const filters = [
  <TextInput key="q" source="q" label="Search" alwaysOn />,
  <NullableBooleanInput key="active" source="isActive" label="Active" />,
];

export const CategoryList = () => (
  // <List
  //   filters={filters}
  //   perPage={25}
  //   sort={{ field: "name", order: "ASC" }}
  //   exporter={false}
  // >
  //   <Datagrid
  //     rowClick="edit"
  //     bulkActionButtons={
  //       <>
  //         <BulkDeleteButton />
  //         <BulkExportButton />
  //       </>
  //     }
  //   >
  //     {/* sssssssss */}
  //     <Thumb label="Image" sortable={false} />
  //     <TextField source="name" />
  //     <TextField source="slug" sortable={false} />
  //     <ReferenceField
  //       source="parentId"
  //       reference="categories"
  //       label="Parent"
  //       link={false}
  //       emptyText="—"
  //       sortable={false}
  //     >
  //       <TextField source="name" />
  //     </ReferenceField>
  //     <BooleanField source="isActive" label="Active" sortable={false} />
  //     <DateField source="createdAt" label="Created" />
  //   </Datagrid>
  // </List>
  <List
    filters={filters}
    perPage={25}
    sort={{ field: "name", order: "ASC" }}
    exporter={false}
  >
    <DataTable rowClick="edit" bulkActionButtons={<BulkDeleteButton />}>
      <DataTable.Col label="Image">
        <Thumb />
      </DataTable.Col>

      <DataTable.Col source="name" />

      <DataTable.Col source="slug" />

      <DataTable.Col label="Parent">
        <ReferenceField
          source="parentId"
          reference="categories"
          link={false}
          emptyText="—"
        >
          <TextField source="name" />
        </ReferenceField>
      </DataTable.Col>

      <DataTable.Col source="isActive" label="Active">
        <BooleanField source="isActive" />
      </DataTable.Col>

      <DataTable.Col source="createdAt" label="Created">
        <DateField source="createdAt" />
      </DataTable.Col>
    </DataTable>
  </List>
);
