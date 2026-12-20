import { useState } from "react";
import { useNotify, useRecordContext } from "react-admin";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardMedia,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DeleteIcon from "@mui/icons-material/Delete";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { http } from "../api/http.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 2;

const errorMessage = (error) =>
  Object.values(error.body?.errors ?? {}).find(
    (value) => typeof value === "string",
  ) ?? error.message;

function Manager({ resource, id, initialImages, max }) {
  const notify = useNotify();
  const [images, setImages] = useState(initialImages);
  const [busy, setBusy] = useState(false);
  const base = `/admin/${resource}/${id}/images`;

  const run = async (action) => {
    setBusy(true);
    try {
      setImages((await action()).data);
    } catch (error) {
      notify(errorMessage(error), { type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const upload = async (fileList) => {
    const files = [...fileList];
    const problem =
      images.length + files.length > max
        ? `Maximum ${max} images (you have ${images.length})`
        : files.find((f) => !ALLOWED.includes(f.type))
          ? "Only JPG, PNG and WEBP images are allowed"
          : files.find((f) => f.size > MAX_MB * 1024 * 1024)
            ? `Each image must be at most ${MAX_MB}MB`
            : null;
    if (problem) return notify(problem, { type: "warning" });

    const form = new FormData();
    for (const file of files) form.append("images", file);
    await run(() => http.post(base, form));
  };

  const move = (index, delta) => {
    const order = images.map((image) => image.id);
    [order[index], order[index + delta]] = [order[index + delta], order[index]];
    return run(() => http.put(`${base}/order`, { order }));
  };

  const saveAlt = (image, alt) => {
    if (alt === (image.alt ?? "")) return;
    return run(() => http.patch(`${base}/${image.id}`, { alt: alt || null }));
  };

  return (
    <Box sx={{ mt: 3 }} data-testid="image-manager">
      <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: "center" }}>
        <Typography variant="h6">
          Images ({images.length}/{max})
        </Typography>
        <Button
          variant="contained"
          component="label"
          startIcon={
            busy ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <CloudUploadIcon />
            )
          }
          disabled={busy || images.length >= max}
        >
          Upload
          <input
            hidden
            multiple
            type="file"
            accept={ALLOWED.join(",")}
            onChange={async (event) => {
              await upload(event.target.files);
              event.target.value = "";
            }}
          />
        </Button>
        <Typography variant="body2" color="text.secondary">
          The first image is the main one. Use the arrows to reorder.
        </Typography>
      </Stack>

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
        {images.map((image, index) => (
          <Card key={image.id} sx={{ width: 200 }} data-testid="image-card">
            <Box sx={{ position: "relative" }}>
              <CardMedia
                component="img"
                height="140"
                image={image.url}
                alt={image.alt ?? ""}
              />
              {index === 0 && (
                <Chip
                  label="Main"
                  color="primary"
                  size="small"
                  sx={{ position: "absolute", top: 8, left: 8 }}
                />
              )}
            </Box>
            <Box sx={{ px: 1, pt: 1 }}>
              <TextField
                key={`${image.id}-${image.alt}`}
                size="small"
                fullWidth
                label="Alt text"
                defaultValue={image.alt ?? ""}
                disabled={busy}
                onBlur={(event) => saveAlt(image, event.target.value.trim())}
              />
            </Box>
            <CardActions sx={{ justifyContent: "space-between" }}>
              <Box>
                <IconButton
                  size="small"
                  aria-label="move left"
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowBackIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="move right"
                  disabled={busy || index === images.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowForwardIcon fontSize="small" />
                </IconButton>
              </Box>
              <IconButton
                size="small"
                color="error"
                aria-label="delete image"
                disabled={busy}
                onClick={() => run(() => http.del(`${base}/${image.id}`))}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </CardActions>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}

export function ImageManager({ resource, max }) {
  const record = useRecordContext();
  if (!record) return null;
  return (
    <Manager
      key={record.id}
      resource={resource}
      id={record.id}
      initialImages={record.images ?? []}
      max={max}
    />
  );
}
