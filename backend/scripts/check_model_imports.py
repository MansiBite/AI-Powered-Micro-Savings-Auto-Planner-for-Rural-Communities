"""
Script to check and update SQLAlchemy model imports to use a single Base class.
"""
import os
import re
from pathlib import Path

# Define the project root and models directory
PROJECT_ROOT = Path(__file__).parent.parent
MODELS_DIR = PROJECT_ROOT / "app" / "models"

# The correct import statement we want to see
CORRECT_IMPORT = "from app.db.base_class import Base"

# Patterns to identify SQLAlchemy model files and imports
MODEL_FILE_PATTERN = "*.py"
IMPORT_PATTERNS = [
    r"from\s+app\.core\.database\s+import\s+Base",
    r"from\s+\.\.db\.base_class\s+import\s+Base",
    r"from\s+app\.db\.base\s+import\s+Base",
]

def check_file(file_path: Path):
    """Check a single file for incorrect Base imports."""
    content = file_path.read_text()
    needs_update = False
    
    # Check for any of the incorrect import patterns
    for pattern in IMPORT_PATTERNS:
        if re.search(pattern, content):
            needs_update = True
            print(f"Found incorrect import in {file_path.relative_to(PROJECT_ROOT)}:")
            print(f"  {pattern}")
    
    # If we need to update, show what the file would look like
    if needs_update:
        print("\nWould update to:")
        updated_content = content
        for pattern in IMPORT_PATTERNS:
            updated_content = re.sub(
                pattern,
                "from app.db.base_class import Base",
                updated_content
            )
        print(updated_content[:500] + "..." if len(updated_content) > 500 else updated_content)
        print("\n" + "="*80 + "\n")
        return True
    
    return False

def main():
    """Check all model files for incorrect Base imports."""
    print(f"Checking model files in {MODELS_DIR}...\n")
    
    model_files = list(MODELS_DIR.glob(MODEL_FILE_PATTERN))
    files_need_update = 0
    
    for model_file in model_files:
        if model_file.name == "__init__.py":
            continue
            
        print(f"Checking {model_file.relative_to(PROJECT_ROOT)}...")
        if check_file(model_file):
            files_need_update += 1
    
    if files_need_update > 0:
        print(f"\nFound {files_need_update} files that need to be updated.")
        print("Please update the imports to use the correct Base class:")
        print(f"  {CORRECT_IMPORT}")
    else:
        print("\nAll model files are using the correct Base import!")

if __name__ == "__main__":
    main()
