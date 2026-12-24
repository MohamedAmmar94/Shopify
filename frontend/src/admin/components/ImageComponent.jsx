import { ImageInput, ImageField, useNotify } from "react-admin";
const MAX_IMAGES = 8;

const validateImages = (images) => {
  if (!images || images.length === 0) {
    return undefined;
  }

  // Validate maximum number of images
  if (images.length > MAX_IMAGES) {
    return `You can upload a maximum of ${MAX_IMAGES} images`;
  }

  // Validate file types
  const invalidImage = images.find(
    ({ rawFile }) => rawFile && !rawFile.type.startsWith("image/"),
  );

  if (invalidImage) {
    return "Only image files are allowed";
  }

  return undefined;
};

export function ImageComponent() {
  const notify = useNotify();

  return (
    <ImageInput
      source="images"
      label="Category images"
      multiple
      // accept="image/*"
      accept={{
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
      }}
      validate={validateImages}
      options={{
        onDropRejected: (rejected) =>
          rejected.forEach(({ file, errors }) =>
            notify(`${file.name}: ${errors[0].message}`, { type: "warning" }),
          ),
      }}
      // accept={{ "image/*": [] }}
      // options={{
      //   onDrop: (accepted, rejected) =>
      //     console.log("drop:", accepted, rejected),
      // }}
    >
      <ImageField source="src" title="title" />
    </ImageInput>
  );
}
