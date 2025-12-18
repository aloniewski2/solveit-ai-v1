// Returns category-aware labels and icons for contextual UI
export function useCategoryContent(category: string) {
  const normalizedCategory = category.toLowerCase();

  // Define category mappings
  const categoryConfigs: Record<string, {
    causeLabel: string;
    stepsLabel: string;
    stepsIcon: string;
    successLabel: string;
    costDIYLabel: string;
    costProLabel: string;
    findProLabel: string;
    diagnoseAnotherLabel: string;
    videoSearchSuffix: string;
  }> = {
    cooking: {
      causeLabel: "What you need to know",
      stepsLabel: "How to make it",
      stepsIcon: "ChefHat",
      successLabel: "Recipe Success Score",
      costDIYLabel: "Ingredients Cost",
      costProLabel: "Restaurant Price",
      findProLabel: "Find a Chef Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "recipe tutorial",
    },
    recipe: {
      causeLabel: "What you need to know",
      stepsLabel: "Recipe Steps",
      stepsIcon: "ChefHat",
      successLabel: "Recipe Success Score",
      costDIYLabel: "Ingredients Cost",
      costProLabel: "Restaurant Price",
      findProLabel: "Find a Chef Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "recipe tutorial",
    },
    gardening: {
      causeLabel: "Understanding the issue",
      stepsLabel: "How to care for it",
      stepsIcon: "Flower2",
      successLabel: "Care Success Score",
      costDIYLabel: "DIY Cost",
      costProLabel: "Landscaper Cost",
      findProLabel: "Find a Gardener Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "gardening guide",
    },
    health: {
      causeLabel: "What might be happening",
      stepsLabel: "Recommended steps",
      stepsIcon: "Heart",
      successLabel: "Self-Care Score",
      costDIYLabel: "Home Remedy",
      costProLabel: "Medical Visit",
      findProLabel: "Find a Doctor Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "health tips",
    },
    wellness: {
      causeLabel: "What might be happening",
      stepsLabel: "Recommended steps",
      stepsIcon: "Heart",
      successLabel: "Wellness Score",
      costDIYLabel: "Home Remedy",
      costProLabel: "Professional Visit",
      findProLabel: "Find a Professional Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "wellness tips",
    },
    learning: {
      causeLabel: "Key concepts",
      stepsLabel: "How to learn this",
      stepsIcon: "GraduationCap",
      successLabel: "Learning Score",
      costDIYLabel: "Self-Study",
      costProLabel: "Tutoring Cost",
      findProLabel: "Find a Tutor Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "tutorial guide",
    },
    diy: {
      causeLabel: "Project overview",
      stepsLabel: "Step-by-step guide",
      stepsIcon: "Hammer",
      successLabel: "Project Success Score",
      costDIYLabel: "DIY Cost",
      costProLabel: "Contractor Cost",
      findProLabel: "Find a Contractor Near Me",
      diagnoseAnotherLabel: "Start Another Project",
      videoSearchSuffix: "DIY tutorial",
    },
    cleaning: {
      causeLabel: "What causes this",
      stepsLabel: "How to clean it",
      stepsIcon: "Sparkles",
      successLabel: "Cleaning Success Score",
      costDIYLabel: "DIY Cost",
      costProLabel: "Professional Cleaning",
      findProLabel: "Find a Cleaner Near Me",
      diagnoseAnotherLabel: "Ask Another Question",
      videoSearchSuffix: "cleaning tutorial",
    },
  };

  // Default repair/fix configuration
  const defaultConfig = {
    causeLabel: "What's causing this?",
    stepsLabel: "How to fix it yourself",
    stepsIcon: "Wrench",
    successLabel: "DIY Success Score",
    costDIYLabel: "DIY Fix",
    costProLabel: "Professional",
    findProLabel: "Find a Pro Near Me",
    diagnoseAnotherLabel: "Diagnose Another Problem",
    videoSearchSuffix: "repair DIY fix",
  };

  // Check for partial matches
  for (const [key, config] of Object.entries(categoryConfigs)) {
    if (normalizedCategory.includes(key) || key.includes(normalizedCategory)) {
      return config;
    }
  }

  return defaultConfig;
}
