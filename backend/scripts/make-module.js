import fs from "node:fs/promises";
import path from "node:path";
import pluralize from "pluralize";

// Get module name from command line
const inputName = process.argv[2];

// Validate input
if (!inputName || !/^[a-zA-Z][a-zA-Z0-9]*$/.test(inputName)) {
  console.error("Please provide a valid module name.");
  console.error("Example: npm run make:module -- Product");
  process.exit(1);
}

// Convert first letter to lowercase
const singularName = inputName.charAt(0).toLowerCase() + inputName.slice(1);

// Generate plural folder name
const pluralName = pluralize(singularName);

// Define paths
const modulesPath = path.resolve("src/modules");
const modulePath = path.join(modulesPath, pluralName);

// Define files
const files = {
  [`${singularName}.controller.js`]: `// ${singularName} controller\n`,

  [`${singularName}.model.js`]: `// ${singularName} model\n`,

  [`${singularName}.resource.js`]: `// ${singularName} resource\n`,

  [`${singularName}.repository.js`]: `// ${singularName} repository\n`,

  [`${singularName}.schemas.js`]: `// ${singularName} schemas\n`,
  [`${singularName}.service.js`]: `// ${singularName} service\n`,
  [`${singularName}.router.js`]: `// ${singularName} router\n`,
};

let moduleCreated = false;

try {
  // Create modules directory
  await fs.mkdir(modulesPath, { recursive: true });

  // Create module directory
  await fs.mkdir(modulePath);
  moduleCreated = true;

  // Create module files
  for (const [fileName, content] of Object.entries(files)) {
    const filePath = path.join(modulePath, fileName);

    await fs.writeFile(filePath, content, { flag: "wx" });
  }

  console.log(`Module "${singularName}" created successfully!`);
  console.log(`Location: ${modulePath}`);
} catch (error) {
  // Remove only the directory created by this execution
  if (moduleCreated) {
    await fs.rm(modulePath, { recursive: true, force: true });
  }

  if (error.code === "EEXIST") {
    console.error(`Module "${pluralName}" already exists.`);
  } else {
    console.error("Failed to create module:", error.message);
  }

  process.exitCode = 1;
}
