import {
  AutocompleteInput,
  BooleanInput,
  Create,
  DeleteButton,
  Edit,
  ReferenceInput,
  SaveButton,
  SimpleForm,
  TextInput,
  Toolbar,
  NumberInput,
  required,
} from "react-admin";
import { ImageComponent } from "../../components/ImageComponent";
// import { ImageManager } from "../../components/ImageManager.jsx";

const FormToolbar = ({ canDelete }) => (
  <Toolbar sx={{ justifyContent: "space-between" }}>
    <SaveButton />
    {canDelete && <DeleteButton mutationMode="pessimistic" />}
  </Toolbar>
);

const ProductForm = ({ canDelete = false }) => (
  <SimpleForm
    toolbar={<FormToolbar canDelete={canDelete} />}
    sx={{ maxWidth: 600 }}
  >
    <TextInput source="sku" validate={required()} fullWidth />
    <TextInput
      source="slug"
      helperText="Leave empty to generate it from the name (it won't change when you rename)"
      fullWidth
    />
    <NumberInput source="stock" min="0" validate={required()} fullWidth />
    <NumberInput source="priceCents" min="0" validate={required()} fullWidth />
    {/* <TextInput
      source="stock"
      validate={required()} 
      fullWidth
    /> */}
    {/* <TextInput
      source="priceCents"
      helperText="Leave empty to generate it from the name (it won't change when you rename)"
      fullWidth
    /> */}
    <TextInput source="description" multiline minRows={3} fullWidth />
    <ImageComponent />
    {/* <ImageManager resource="categories" max={5} /> */}

    <ReferenceInput source="category_id" reference="categories">
      <AutocompleteInput
        optionText="name"
        label=" category"
        emptyText="— none (top level) —"
      />
    </ReferenceInput>
    <BooleanInput source="isActive" label="Active" defaultValue />
  </SimpleForm>
);

export const ProductCreate = () => {
  // console.log("ssss");
  return (
    <Create redirect="list">
      <ProductForm />
    </Create>
  );
};

export const ProductEdit = () => (
  <Edit mutationMode="pessimistic" redirect="list">
    <ProductForm canDelete />

    {/* <ImageManager resource="categories" max={5} /> */}
  </Edit>
);
