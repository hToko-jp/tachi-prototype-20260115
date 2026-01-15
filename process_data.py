import csv
import json

def process_csv():
    input_file = r'c:\Users\teacher09\Desktop\AntiGravity\test\data.csv'
    output_file = r'c:\Users\teacher09\Desktop\AntiGravity\test\web_data.js'

    data = []
    
    # Mapping for Fullwidth digits to numbers
    grade_map = {
        '\uff11': 1, # １
        '\uff12': 2, # ２
        '\uff13': 3, # ３
        '\uff14': 4, # ４
        '\uff15': 5, # ５
        '\uff16': 6  # ６
    }

    try:
        with open(input_file, 'r', encoding='cp932', errors='replace') as f:
            reader = csv.reader(f)
            for row in reader:
                if len(row) < 8:
                    continue
                
                # Check Grade column definition
                grade_col = row[0]
                grade = None
                for key, val in grade_map.items():
                    if key in grade_col:
                        grade = val
                        break
                
                if grade is None:
                    continue

                # Check stats
                try:
                    height = float(row[5]) if row[5].strip() else None
                    # weight might be in row[7]
                    weight = float(row[7]) if row[7].strip() else None
                except ValueError:
                    continue

                if height is None or weight is None:
                    continue

                # Gender
                # '男' (\u7537) -> Male
                # '女' (\u5973) -> Female
                gender_raw = row[4]
                if '\u7537' in gender_raw:
                    gender = 'Male'
                elif '\u5973' in gender_raw:
                    gender = 'Female'
                else:
                    # Fallback or skip
                    # Debug print if unexpected
                    # print(f"Unknown gender: {repr(gender_raw)}")
                    continue

                # Rohrer Index calculation
                # Formula: weight / height^3 * 10^7
                rohrer = None
                if height > 0:
                    rohrer = (weight / (height ** 3)) * 10000000
                    rohrer = round(rohrer, 1)

                data.append({
                    'grade': grade,
                    'gender': gender,
                    'height': height,
                    'weight': weight,
                    'rohrer': rohrer
                })
        
        # Write to JS file
        js_content = f"window.csvData = {json.dumps(data, indent=2)};"
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(js_content)
        
        print(f"Successfully processed {len(data)} records.")

    except Exception as e:
        print(f"Error processing data: {e}")

if __name__ == "__main__":
    process_csv()
