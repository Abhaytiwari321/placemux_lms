import os
import re

# Handle both quotes and backticks, with or without trailing slash
api_url_pattern = re.compile(r"[`'\"]http://localhost:5000/api/?(.*?)[`'\"]")
replacement = r"`${API_URL}/\1`"

files_to_update = [
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\student\\StudentLectureView.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\student\\StudentLearn.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\student\\StudentDashboard.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\student\\StudentAssignmentView.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\student\\StudentAssignments.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\ViewSubmissions.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\InstructorStudents.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\InstructorDashboard.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\InstructorLectures.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\InstructorAssignments.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\EditAssignment.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\instructor\\CreateAssignment.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\admin\\AdminUsers.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\admin\\EditUser.jsx",
    "c:\\Users\\risha\\Desktop\\placemux_lms\\frontend\\src\\pages\\admin\\AdminDashboard.jsx"
]

def update_file(file_path):
    if not os.path.exists(file_path):
        return

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = api_url_pattern.sub(replacement, content)
    
    if new_content != content:
        # Check if already imported
        if "from '../config'" in new_content or "from '../../config'" in new_content or "from './config'" in new_content or "API_URL" in content:
            pass
        else:
            parts = file_path.split('\\')
            try:
                src_index = parts.index('src')
                levels_down = len(parts) - src_index - 2
                rel_path = '../' * levels_down + 'config'
                if rel_path == 'config': rel_path = './config'
                new_content = f"import {{ API_URL }} from '{rel_path}';\n" + new_content
            except ValueError: pass
        
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated: {file_path}")
    else:
        print(f"No changes: {file_path}")

for f in files_to_update:
    update_file(f)
