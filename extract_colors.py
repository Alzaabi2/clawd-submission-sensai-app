from PIL import Image
import collections

def get_colors(image_path, num_colors=10):
    try:
        img = Image.open(image_path)
        img = img.convert("RGB")
        # Resize to speed up processing
        img = img.resize((150, 150))
        colors = img.getcolors(150 * 150)
        
        # Sort by count
        sorted_colors = sorted(colors, key=lambda t: t[0], reverse=True)
        
        print("Top Colors found:")
        for count, color in sorted_colors[:20]:
            hex_color = '#{:02x}{:02x}{:02x}'.format(color[0], color[1], color[2]).upper()
            print(f"Hex: {hex_color}, Count: {count}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    image_path = "/Users/tayler/.gemini/antigravity/brain/b1b4d144-ddc6-4fa9-90a1-b83041de1ed0/uploaded_image_1768345896149.png"
    get_colors(image_path)
