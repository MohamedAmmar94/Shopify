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

const CategoryForm = ({ canDelete = false }) => (
  <SimpleForm
    toolbar={<FormToolbar canDelete={canDelete} />}
    sx={{ maxWidth: 600 }}
  >
    <TextInput source="name" validate={required()} fullWidth />
    <TextInput
      source="slug"
      helperText="Leave empty to generate it from the name (it won't change when you rename)"
      fullWidth
    />
    <TextInput source="description" multiline minRows={3} fullWidth />
    <ImageComponent />
    {/* <ImageManager resource="categories" max={5} /> */}

    <ReferenceInput source="parentId" reference="categories">
      <AutocompleteInput
        optionText="name"
        label="Parent category"
        emptyText="— none (top level) —"
      />
    </ReferenceInput>
    <BooleanInput source="isActive" label="Active" defaultValue />
  </SimpleForm>
);

export const CategoryCreate = () => {
  // console.log("ssss");
  return (
    <Create redirect="edit">
      <CategoryForm />
    </Create>
  );
};

export const CategoryEdit = () => (
  <Edit mutationMode="pessimistic" redirect="edit">
    <CategoryForm canDelete />

    {/* <ImageManager resource="categories" max={5} /> */}
  </Edit>
);
