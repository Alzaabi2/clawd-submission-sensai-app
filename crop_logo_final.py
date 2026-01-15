from PIL import Image

def crop_image():
    try:
        img = Image.open('assets/logo_home.png')
        # Crop to exclude the bottom text block
        # Content ends at 796, text starts at 809.
        # Cropping at 802 (middle of the gap).
        cropped_img = img.crop((0, 0, img.width, 802))
        cropped_img.save('assets/logo_home.png')
        print(f"Successfully cropped image to {cropped_img.size}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    crop_image()
