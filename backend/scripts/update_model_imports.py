"""
Script to update SQLAlchemy model imports to use a single Base class.
"""
import re
from pathlib import Path

# Define the project root and models directory
PROJECT_ROOT = Path(__file__).parent.parent
MODELS_DIR = PROJECT_ROOT / "app" / "models"

# The correct import statement we want to use
CORRECT_IMPORT = "from app.db.base_class import Base"

# Patterns to identify SQLAlchemy model files and imports
MODEL_FILE_PATTERN = "*.py"
IMPORT_PATTERNS = [
    r"from\s+app\s*\.\s*core\s*\.\s*database\s+import\s+Base\b",
    r"from\s+\.\s*db\s*\.\s*base_class\s+import\s+Base\b",
    r"from\s+app\s*\.\s*db\s*\.\s*base\s+import\s+Base\b",
    r"from\s+\.\s*base_class\s+import\s+Base\b",
]

def update_file(file_path: Path):
    """Update a single file with the correct Base import."""
    content = file_path.read_text(encoding='utf-8')
    original_content = content
    
    # Replace all incorrect import patterns
    for pattern in IMPORT_PATTERNS:
        content = re.sub(
            pattern,
            "from app.db.base_class import Base",
            content,
            flags=re.IGNORECASE
        )
    
    # Only write if changes were made
    if content != original_content:
        file_path.write_text(content, encoding='utf-8')
        print(f"Updated imports in {file_path.relative_to(PROJECT_ROOT)}")
        return True
    
    return False

def main():
    """Update all model files with the correct Base import."""
    print(f"Updating model files in {MODELS_DIR}...\n")
    
    model_files = list(MODELS_DIR.glob(MODEL_FILE_PATTERN))
    files_updated = 0
    
    for model_file in model_files:
        if model_file.name == "__init__.py":
            continue
            
        if update_file(model_file):
            files_updated += 1
    
    if files_updated > 0:
        print(f"\nUpdated {files_updated} files to use the correct Base import:")
        print(f"  {CORRECT_IMPORT}")
    else:
        print("\nAll model files already using the correct Base import!")

if __name__ == "__main__":
    main()
