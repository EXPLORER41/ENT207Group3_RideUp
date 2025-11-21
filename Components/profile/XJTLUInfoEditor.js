import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Building2 } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";

const SCHOOLS = [
  "School of AI and Advanced Computing",
  "School of CHIPS",
  "Entrepreneurship and Enterprise Hub",
  "School of Intelligent Finance and Business",
  "School of Intelligent Manufacturing Ecosystem",
  "School of Internet of Things",
  "School of Robotics",
  "School of Cultural Technology",
  "School of Film and Television Arts Tech",
  "School of Architecture and Design",
  "XJTLU Entrepreneur College (Taicang)",
  "International Business School Suzhou (IBSS)",
  "School of Languages",
  "School of Mathematics",
  "School of Science",
  "School of Humanities and Social Sciences",
  "School of Design"
];

const ROLES = [
  "Undergraduate Student",
  "Master's Student",
  "PhD Student",
  "Academic / Teaching Staff",
  "Administrative Staff",
  "Alumni"
];

export default function XJTLUInfoEditor({ isOpen, onClose, currentData, onSave }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    xjtlu_role: currentData?.xjtlu_role || "",
    xjtlu_school: currentData?.xjtlu_school || "",
    xjtlu_year: currentData?.xjtlu_year || "",
    xjtlu_major: currentData?.xjtlu_major || ""
  });

  const handleRoleSelect = (role) => {
    setFormData(prev => ({ 
      ...prev, 
      xjtlu_role: role,
      // Clear year and major if not undergraduate
      xjtlu_year: role === "Undergraduate Student" ? prev.xjtlu_year : "",
      xjtlu_major: role === "Undergraduate Student" ? prev.xjtlu_major : ""
    }));
    setStep(2);
  };

  const handleSchoolSelect = (school) => {
    setFormData(prev => ({ ...prev, xjtlu_school: school }));
    
    // If undergraduate, go to year step, otherwise go to major (optional final step)
    if (formData.xjtlu_role === "Undergraduate Student") {
      setStep(3);
    } else {
      // For non-undergraduates, save immediately after school
      const finalData = {
        ...formData,
        xjtlu_school: school,
        xjtlu_year: "",
        xjtlu_major: ""
      };
      onSave(finalData);
      onClose();
    }
  };

  const handleYearSelect = (year) => {
    setFormData(prev => ({ ...prev, xjtlu_year: year }));
    setStep(4);
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white w-full md:max-w-lg md:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="relative p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-xl shadow-md overflow-hidden flex items-center justify-center">
                <img 
                  src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f6103322d089244812f51d/0ba493df3_Logo_XJTLU.jpg" 
                  alt="XJTLU" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">XJTLU Info</h2>
                <p className="text-sm text-gray-500">Complete your campus profile</p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="px-6 pt-4">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map((s) => {
                const maxSteps = formData.xjtlu_role === "Undergraduate Student" ? 4 : 2;
                return (
                  <div
                    key={s}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      s <= step && s <= maxSteps ? "bg-purple-500" : "bg-gray-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {/* Step 1: Role */}
              {step === 1 && (
                <motion.div
                  key="role"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-3"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your role at XJTLU</h3>
                  {ROLES.map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className="w-full p-4 rounded-2xl border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all text-left flex items-center justify-between group"
                    >
                      <span className="font-medium text-gray-900">{role}</span>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 transition-colors" />
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Step 2: School */}
              {step === 2 && (
                <motion.div
                  key="school"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-3"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your school or department</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {SCHOOLS.map((school) => (
                      <button
                        key={school}
                        onClick={() => handleSchoolSelect(school)}
                        className="w-full p-3 rounded-2xl border border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all text-left flex items-center justify-between group"
                      >
                        <span className="text-sm font-medium text-gray-900">{school}</span>
                        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Year (only for Undergraduate) */}
              {step === 3 && formData.xjtlu_role === "Undergraduate Student" && (
                <motion.div
                  key="year"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-3"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Year of study</h3>
                  {["Year 1", "Year 2", "Year 3", "Year 4"].map((year) => (
                    <button
                      key={year}
                      onClick={() => handleYearSelect(year)}
                      className="w-full p-4 rounded-2xl border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all text-left flex items-center justify-between group"
                    >
                      <span className="font-medium text-gray-900">{year}</span>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-500 transition-colors" />
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Step 4: Major (optional, only for Undergraduate) */}
              {step === 4 && formData.xjtlu_role === "Undergraduate Student" && (
                <motion.div
                  key="major"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Your major</h3>
                  <p className="text-sm text-gray-500 mb-4">Optional - you can skip this</p>
                  <Input
                    placeholder="e.g., Computer Science, Business Analytics..."
                    value={formData.xjtlu_major}
                    onChange={(e) => setFormData(prev => ({ ...prev, xjtlu_major: e.target.value }))}
                    className="rounded-2xl border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                  />
                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={handleSave}
                      variant="outline"
                      className="flex-1 rounded-2xl border-2"
                    >
                      Skip
                    </Button>
                    <Button
                      onClick={handleSave}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-2xl"
                    >
                      Save
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}