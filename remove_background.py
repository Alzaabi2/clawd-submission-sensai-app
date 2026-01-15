from PIL import Image
import sys

def remove_background(input_path, output_path):
    try:
        img = Image.open(input_path)
        img = img.convert("RGBA")
        datas = img.getdata()

        newData = []
        for item in datas:
            # Check for white/light grey (checkerboard)
            # Typically checkerboard is pure white + light grey
            if (item[0] > 200 and item[1] > 200 and item[2] > 200):
                newData.append((255, 255, 255, 0))
            else:
                newData.append(item)

        img.putdata(newData)
        img.save(output_path, "PNG")
        print(f"Successfully processed {input_path} to {output_path}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Hardcoded paths for simplicity in this context
    input_file = "/Users/tayler/.gemini/antigravity/brain/b1b4d144-ddc6-4fa9-90a1-b83041de1ed0/uploaded_image_1768344975679.jpg"
    output_file = "/Users/tayler/Desktop/subsensai-app-main/assets/images/logo-new.png"
    remove_background(input_file, output_file)
