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

export const ProductList = () => (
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

      <DataTable.Col source="sku" />

      <DataTable.Col source="slug" />
      <DataTable.Col source="stock" />
      <DataTable.Col label="Category">
        <TextField source="category.name" />
      </DataTable.Col>
      <DataTable.Col label="Seller">
        <ReferenceField
          source="seller"
          reference="sellers"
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
