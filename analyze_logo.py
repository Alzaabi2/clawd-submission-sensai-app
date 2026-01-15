from PIL import Image

def analyze_image():
    try:
        img = Image.open('assets/logo_home.png')
        print(f"Format: {img.format}, Size: {img.size}, Mode: {img.mode}")
        
        width, height = img.size
        # Ensure RGBA
        img = img.convert("RGBA")
        
        # Get data
        pixels = img.load()
        
        content_rows = []
        for y in range(height):
            has_content = False
            for x in range(width):
                # Check alpha channel
                if pixels[x, y][3] > 0:
                    has_content = True
                    break
            if has_content:
                content_rows.append(y)
                
        if content_rows:
            print(f"Content spans from row {content_rows[0]} to {content_rows[-1]}")
            
            # Analyze gaps
            gaps = []
            prev_row = content_rows[0]
            for row in content_rows[1:]:
                # If current row is more than 1 pixel away from previous content row
                if row > prev_row + 1:
                    gaps.append((prev_row, row))
                prev_row = row
            
            if gaps:
                print("Found gaps (potentially separating mascot and text):")
                for start, end in gaps:
                    print(f"Gap from {start} to {end} (Height: {end - start})")
                    
                    # Heuristic: If gap is significant, it might separate text.
                    # Usually text is below, so we want the content BEFORE the last gap?
            else:
                print("No horizontal gaps found.")
        else:
            print("Image appears empty.")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    analyze_image()
