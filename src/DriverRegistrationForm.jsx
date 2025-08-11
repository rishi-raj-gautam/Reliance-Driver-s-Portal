import React, { useState } from 'react';
import { User, Calendar, Home, Hash, FileText, Camera, Shield, Truck, Mail, Phone, CreditCard, Upload, CheckCircle, AlertCircle } from 'lucide-react';

const DriverRegistrationForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    address: '',
    nationalInsuranceNumber: '',
    email: '',
    phoneNumber: '',
    vanSize: '',
    bankAccountDetails: {
      accountName: '',
      accountNumber: '',
      sortCode: ''
    }
  });

  const [documentUrls, setDocumentUrls] = useState({
    proofOfAddress: '',
    drivingLicenseFront: '',
    drivingLicenseBack: '',
    goodsInTransitInsurance: '',
    vanInsurance: '',
    vanFrontPhoto: '',
    vanSidePhoto: ''
  });

  const [uploadStatus, setUploadStatus] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const uploadFile = async (file, fieldName) => {
    try {
      setUploadStatus(prev => ({ ...prev, [fieldName]: 'uploading' }));

      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('https://your-vps-domain.com/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setDocumentUrls(prev => ({
          ...prev,
          [fieldName]: result.url
        }));
        setUploadStatus(prev => ({ ...prev, [fieldName]: 'success' }));
        return result.url;
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (error) {
      setUploadStatus(prev => ({ ...prev, [fieldName]: 'error' }));
      console.error('Upload error:', error);
      alert(`Upload failed for ${fieldName}: ${error.message}`);
      return null;
    }
  };

  const handleFileUpload = async (fieldName, file) => {
    if (file) {
      await uploadFile(file, fieldName);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const requiredDocs = [
        'proofOfAddress', 'drivingLicenseFront', 'drivingLicenseBack',
        'goodsInTransitInsurance', 'vanInsurance', 'vanFrontPhoto', 'vanSidePhoto'
      ];

      const missingDocs = requiredDocs.filter(doc => !documentUrls[doc]);
      
      if (missingDocs.length > 0) {
        alert(`Please upload all required documents. Missing: ${missingDocs.join(', ')}`);
        setIsSubmitting(false);
        return;
      }

      const registrationData = {
        ...formData,
        documentUrls
      };

      const response = await fetch('https://your-vps-domain.com/api/driver-registration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      const result = await response.json();

      if (result.success) {
        alert('Driver registration submitted successfully!');
      } else {
        throw new Error(result.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert(`Registration failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const FileUploadField = ({ label, fieldName, accept, required = true, note = '', icon: Icon }) => {
    const status = uploadStatus[fieldName];
    
    return (
      <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20 hover:bg-white/90 transition-all duration-200">
        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-gray-600" />}
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        
        <div className="relative">
          <input
            type="file"
            required={required}
            accept={accept}
            onChange={(e) => handleFileUpload(fieldName, e.target.files[0])}
            className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
            disabled={status === 'uploading'}
          />
          
          <div className="absolute right-3 top-2">
            {status === 'uploading' && (
              <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            )}
            {status === 'success' && (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            {status === 'error' && (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
          </div>
        </div>
        
        {note && <p className="text-xs text-gray-500 mt-1">{note}</p>}
        
        {documentUrls[fieldName] && (
          <div className="mt-2 p-2 bg-green-50/80 backdrop-blur-sm rounded-lg border border-green-200/50">
            <p className="text-xs text-green-700 font-medium flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              File uploaded successfully
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-100/40 py-8">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-t-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              Driver Registration
            </h1>
            <p className="text-blue-100 mt-2 text-sm">
              Complete all sections to join our driver network
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-b-2xl shadow-xl border-x border-b border-white/20">
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* Personal Information Section */}
            <div className="p-4 bg-gradient-to-br from-blue-50/80 to-indigo-50/80 backdrop-blur-sm rounded-xl border border-blue-100/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-blue-800">Personal Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-600" />
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                  />
                </div>

                <div className="md:col-span-2 p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Home className="w-4 h-4 text-gray-600" />
                    Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="Enter your full address"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Hash className="w-4 h-4 text-gray-600" />
                    National Insurance Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nationalInsuranceNumber}
                    onChange={(e) => handleInputChange('nationalInsuranceNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="XX 12 34 56 X"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-600" />
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="your.email@example.com"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-600" />
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="+44 7xxx xxx xxx"
                  />
                </div>
              </div>
            </div>

            {/* Documents Section */}
            <div className="p-4 bg-gradient-to-br from-green-50/80 to-emerald-50/80 backdrop-blur-sm rounded-xl border border-green-100/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-green-800">Required Documents</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FileUploadField
                  label="Proof of Address (3+ months old)"
                  fieldName="proofOfAddress"
                  accept=".pdf,.jpg,.jpeg,.png"
                  note="Upload utility bill, bank statement, etc."
                  icon={FileText}
                />

                <FileUploadField
                  label="Driving License (Front)"
                  fieldName="drivingLicenseFront"
                  accept=".jpg,.jpeg,.png"
                  icon={Camera}
                />

                <FileUploadField
                  label="Driving License (Back)"
                  fieldName="drivingLicenseBack"
                  accept=".jpg,.jpeg,.png"
                  icon={Camera}
                />

                <FileUploadField
                  label="Goods in Transit Insurance"
                  fieldName="goodsInTransitInsurance"
                  accept=".pdf,.jpg,.jpeg,.png"
                  icon={Shield}
                />

                <FileUploadField
                  label="Van Insurance"
                  fieldName="vanInsurance"
                  accept=".pdf,.jpg,.jpeg,.png"
                  icon={Shield}
                />
              </div>
            </div>

            {/* Vehicle Information Section */}
            <div className="p-4 bg-gradient-to-br from-orange-50/80 to-amber-50/80 backdrop-blur-sm rounded-xl border border-orange-100/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg flex items-center justify-center">
                  <Truck className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-orange-800">Vehicle Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Van Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.vanSize}
                    onChange={(e) => handleInputChange('vanSize', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                  >
                    <option value="">Select van size</option>
                    <option value="small">Small Van (Up to 3.5m³)</option>
                    <option value="medium">Medium Van (3.5m³ - 6m³)</option>
                    <option value="large">Large Van (6m³ - 10m³)</option>
                    <option value="xlarge">Extra Large Van (10m³+)</option>
                  </select>
                </div>

                <FileUploadField
                  label="Van Photo (Front) - 500x500px"
                  fieldName="vanFrontPhoto"
                  accept=".jpg,.jpeg,.png"
                  icon={Camera}
                />

                <FileUploadField
                  label="Van Photo (Side) - 500x500px"
                  fieldName="vanSidePhoto"
                  accept=".jpg,.jpeg,.png"
                  icon={Camera}
                />
              </div>
            </div>

            {/* Bank Details Section */}
            <div className="p-4 bg-gradient-to-br from-purple-50/80 to-pink-50/80 backdrop-blur-sm rounded-xl border border-purple-100/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-purple-800">Bank Account Details</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.bankAccountDetails.accountName}
                    onChange={(e) => handleInputChange('bankAccountDetails.accountName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="Account holder name"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.bankAccountDetails.accountNumber}
                    onChange={(e) => handleInputChange('bankAccountDetails.accountNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="12345678"
                  />
                </div>

                <div className="p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-white/20">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.bankAccountDetails.sortCode}
                    onChange={(e) => handleInputChange('bankAccountDetails.sortCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-sm"
                    placeholder="12-34-56"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-200 flex items-center gap-3 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 disabled:transform-none"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing Registration...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Complete Registration</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Security & Requirements Footer */}
        <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg">
          <div className="text-center">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center justify-center gap-2">
              <Shield className="w-4 h-4 text-green-600" />
              Secure & Verified Registration
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600 mb-4">
              <div className="flex items-center justify-center gap-1 p-2 bg-green-50/80 backdrop-blur-sm rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Personal Info
              </div>
              <div className="flex items-center justify-center gap-1 p-2 bg-blue-50/80 backdrop-blur-sm rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                Documents
              </div>
              <div className="flex items-center justify-center gap-1 p-2 bg-orange-50/80 backdrop-blur-sm rounded-lg">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                Vehicle Info
              </div>
              <div className="flex items-center justify-center gap-1 p-2 bg-purple-50/80 backdrop-blur-sm rounded-lg">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                Bank Details
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3 text-xs text-gray-500">
              <span>Secure data encryption:</span>
              <div className="flex space-x-1">
                <div className="w-6 h-4 bg-gradient-to-r from-green-600 to-green-700 rounded flex items-center justify-center shadow-sm">
                  <span className="text-xs font-bold text-white">SSL</span>
                </div>
                <div className="w-8 h-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded flex items-center justify-center shadow-sm">
                  <span className="text-xs font-bold text-white">256bit</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverRegistrationForm;
