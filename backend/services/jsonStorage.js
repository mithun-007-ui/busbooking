const fs = require('fs');
const path = require('path');

// Path to the backend/data directory
const dataDirectory = path.join(__dirname, '..', 'data');

// Build the full path for a JSON file inside backend/data
function getFilePath(fileName) {
  return path.join(dataDirectory, fileName);
}

// Read and parse data from a JSON file
function readJsonFile(fileName) {
  try {
    const filePath = getFilePath(fileName);

    if (!fs.existsSync(filePath)) {
      return [];
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');

    if (!fileContent.trim()) {
      return [];
    }

    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error reading ' + fileName + ':', error.message);
    return [];
  }
}

// Save data to a JSON file
function writeJsonFile(fileName, data) {
  try {
    if (!fs.existsSync(dataDirectory)) {
      fs.mkdirSync(dataDirectory, { recursive: true });
    }

    const filePath = getFilePath(fileName);
    const jsonString = JSON.stringify(data, null, 2);

    fs.writeFileSync(filePath, jsonString, 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing ' + fileName + ':', error.message);
    return false;
  }
}

module.exports = {
  readJsonFile,
  writeJsonFile,
};
