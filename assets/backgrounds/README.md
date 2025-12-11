# Weather Background Images

This directory contains dynamic background images for the WeatherWise application. Each image corresponds to a specific time of day and weather condition.

## Directory Structure

```
backgrounds/
├── early_morning/    (4 AM - Sunrise)
├── morning/          (Sunrise - 11 AM)
├── afternoon/        (11 AM - 5 PM)
├── evening/          (5 PM - Sunset+1)
└── night/            (Sunset+1 - 4 AM)
```

## Required Images (40 total)

Each time period needs 8 weather condition backgrounds:
- clear
- partly_cloudy
- overcast
- rain
- thunderstorm
- snow
- fog
- haze

---

## 📸 Image Generation Prompts

All detailed image generation prompts are available in **[IMAGE_PROMPTS.md](IMAGE_PROMPTS.md)**.

The prompts file includes:
- ✅ Complete prompts for all 40 required images
- 📋 Organized by time period (early_morning, morning, afternoon, evening, night)
- ✓ Status markers showing which images exist (✅) and which are missing (❌)
- 📊 Progress tracker showing 21/40 (52.5%) complete
- 💡 Usage instructions for generating images

**Quick links to sections:**
- [Early Morning Prompts](IMAGE_PROMPTS.md#early-morning-4-am---sunrise) (8/8 ✅)
- [Morning Prompts](IMAGE_PROMPTS.md#morning-sunrise---11-am) (8/8 ✅)
- [Afternoon Prompts](IMAGE_PROMPTS.md#afternoon-11-am---5-pm) (5/8 ⚠️)
- [Evening Prompts](IMAGE_PROMPTS.md#evening-5-pm---sunset1) (0/8 ❌)
- [Night Prompts](IMAGE_PROMPTS.md#night-sunset1---4-am) (0/8 ❌)

---

## Generation Status

| Time Period | Status | Count |
|-------------|--------|-------|
| Early Morning | ✅ Complete | 8/8 |
| Morning | ✅ Complete | 8/8 |
| Afternoon | ⚠️ Partial | 5/8 |
| Evening | ❌ Missing | 0/8 |
| Night | ❌ Missing | 0/8 |
| **Total** | **52.5%** | **21/40** |

## Image Specifications

- **Format**: JPG (for best compatibility and file size)
- **Dimensions**: Minimum 1920x1080 (Full HD)
- **Quality**: High quality, photorealistic style
- **Style**: Consistent realistic aesthetic across all images
- **Color**: Natural colors appropriate for each weather condition and time

## Fallback System

The application includes CSS gradient fallbacks for missing images:
- **Clear**: Blue gradient
- **Cloudy**: Gray gradient  
- **Rain**: Dark blue-gray gradient
- **Storm**: Very dark gradient
- **Snow**: Blue-white gradient
- **Fog/Haze**: Light gray gradient

Missing images will gracefully fall back to these gradients until they are generated.

## Generation Instructions

To generate missing images:

1. Open [IMAGE_PROMPTS.md](IMAGE_PROMPTS.md)
2. Find the ❌ marked image you want to create
3. Copy its prompt
4. Use an AI image generator (Gemini, DALL-E, Midjourney, etc.)
5. Save the generated image with the exact filename (e.g., `clear.jpg`)
6. Place in the appropriate time period folder
7. Ensure image is at least 1920x1080 resolution

## Notes

- All prompts are optimized for photorealistic, high-quality landscape images
- Images should maintain visual consistency across time periods
- Weather conditions should be clearly identifiable
- Time of day lighting should be accurately represented
