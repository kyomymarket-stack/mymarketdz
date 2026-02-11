import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import {
    Upload, Brain, Zap, CheckCircle, XCircle,
    Loader2, Download, Eye, Trash2, FileImage,
    Sparkles, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeImageVision, type VisionAnalysisResult } from '../lib/ai-vision';
import { useToast } from '../context/ToastContext';

interface AnalyzedImage {
    url: string;
    file?: File;
    analysis?: VisionAnalysisResult;
    status: 'pending' | 'analyzing' | 'complete' | 'error';
    error?: string;
}

export default function AIVisionBatch() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [images, setImages] = useState<AnalyzedImage[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [selectedImage, setSelectedImage] = useState<AnalyzedImage | null>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);

        const newImages: AnalyzedImage[] = await Promise.all(
            files.map(async (file) => {
                const url = URL.createObjectURL(file);
                return {
                    url,
                    file,
                    status: 'pending' as const
                };
            })
        );

        setImages(prev => [...prev, ...newImages]);
        e.target.value = '';
    };

    const analyzeAll = async () => {
        setIsAnalyzing(true);
        setProgress({ current: 0, total: images.length });

        for (let i = 0; i < images.length; i++) {
            const image = images[i];

            // Update status to analyzing
            setImages(prev => prev.map((img, idx) =>
                idx === i ? { ...img, status: 'analyzing' as const } : img
            ));

            try {
                const analysis = await analyzeImageVision(image.url);

                setImages(prev => prev.map((img, idx) =>
                    idx === i ? { ...img, analysis, status: 'complete' as const } : img
                ));
            } catch (error) {
                setImages(prev => prev.map((img, idx) =>
                    idx === i ? {
                        ...img,
                        status: 'error' as const,
                        error: (error as Error).message
                    } : img
                ));
            }

            setProgress({ current: i + 1, total: images.length });
        }

        setIsAnalyzing(false);
        toast('Image analysis complete!', 'success');
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const exportResults = () => {
        const results = images.map(img => ({
            filename: img.file?.name,
            analysis: img.analysis
        }));

        const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vision-analysis-${Date.now()}.json`;
        a.click();

        toast('Analysis exported successfully', 'success');
    };

    const completedCount = images.filter(img => img.status === 'complete').length;
    const errorCount = images.filter(img => img.status === 'error').length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                                <div className="p-3 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl text-white">
                                    <Brain size={28} />
                                </div>
                                AI Vision Mastermind
                            </h1>
                            <p className="text-sm text-gray-500 mt-2">Batch analyze product photos with advanced AI vision</p>
                        </div>
                        <Button variant="ghost" onClick={() => navigate(-1)}>
                            Back
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Upload Zone */}
                {images.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                        />

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="cursor-pointer border-4 border-dashed border-indigo-200 rounded-[3rem] p-20 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group"
                        >
                            <div className="flex flex-col items-center gap-6">
                                <div className="p-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-full group-hover:scale-110 transition-transform">
                                    <Upload size={48} className="text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 mb-2">Upload Product Photos</h2>
                                    <p className="text-gray-500">Drag & drop or click to select multiple images</p>
                                </div>
                                <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-500/20">
                                    <Upload size={20} className="mr-2" />
                                    Choose Files
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="space-y-8">
                        {/* Stats & Actions */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-8">
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">{images.length}</div>
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Images</div>
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-green-600">{completedCount}</div>
                                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Analyzed</div>
                                    </div>
                                    {errorCount > 0 && (
                                        <div>
                                            <div className="text-3xl font-black text-red-600">{errorCount}</div>
                                            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Errors</div>
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleFileSelect}
                                        className="hidden"
                                    />
                                    <Button
                                        variant="outline"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isAnalyzing}
                                    >
                                        <Upload size={16} className="mr-2" />
                                        Add More
                                    </Button>

                                    {completedCount > 0 && (
                                        <Button variant="outline" onClick={exportResults}>
                                            <Download size={16} className="mr-2" />
                                            Export Results
                                        </Button>
                                    )}

                                    <Button
                                        onClick={analyzeAll}
                                        disabled={isAnalyzing || completedCount === images.length}
                                        className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 font-bold shadow-lg shadow-indigo-500/20"
                                    >
                                        {isAnalyzing ? (
                                            <>
                                                <Loader2 size={16} className="mr-2 animate-spin" />
                                                Analyzing {progress.current}/{progress.total}
                                            </>
                                        ) : (
                                            <>
                                                <Zap size={16} className="mr-2" />
                                                Analyze All
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            {isAnalyzing && (
                                <div className="mt-6">
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-indigo-600 to-violet-600"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Image Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {images.map((image, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="group relative bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-xl transition-all"
                                >
                                    {/* Image */}
                                    <div className="aspect-square bg-gray-100 relative">
                                        <img
                                            src={image.url}
                                            alt=""
                                            className="w-full h-full object-cover"
                                        />

                                        {/* Status Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        {/* Status Icon */}
                                        <div className="absolute top-3 right-3">
                                            {image.status === 'pending' && (
                                                <div className="p-2 bg-gray-500 rounded-full">
                                                    <FileImage size={16} className="text-white" />
                                                </div>
                                            )}
                                            {image.status === 'analyzing' && (
                                                <div className="p-2 bg-indigo-600 rounded-full">
                                                    <Loader2 size={16} className="text-white animate-spin" />
                                                </div>
                                            )}
                                            {image.status === 'complete' && (
                                                <div className="p-2 bg-green-600 rounded-full">
                                                    <CheckCircle size={16} className="text-white" />
                                                </div>
                                            )}
                                            {image.status === 'error' && (
                                                <div className="p-2 bg-red-600 rounded-full">
                                                    <XCircle size={16} className="text-white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {image.status === 'complete' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => setSelectedImage(image)}
                                                    className="flex-1 bg-white text-gray-900 hover:bg-gray-100"
                                                >
                                                    <Eye size={14} className="mr-1" />
                                                    View
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => removeImage(index)}
                                                className="bg-white/90 hover:bg-red-50 border-white text-red-600"
                                            >
                                                <Trash2 size={14} />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-3">
                                        <div className="text-xs font-bold text-gray-900 truncate">
                                            {image.file?.name || 'Image'}
                                        </div>
                                        {image.analysis?.product_insights && (
                                            <div className="text-[10px] text-gray-500 mt-1 flex items-center gap-1">
                                                <Sparkles size={10} className="text-indigo-500" />
                                                {image.analysis.product_insights.category}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Analysis Detail Modal */}
            <AnimatePresence>
                {selectedImage && selectedImage.analysis && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
                        onClick={() => setSelectedImage(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                                <h3 className="text-xl font-black text-gray-900">Vision Analysis Results</h3>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedImage(null)}>
                                    ✕
                                </Button>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-2 gap-8">
                                    {/* Image */}
                                    <div>
                                        <img
                                            src={selectedImage.url}
                                            alt=""
                                            className="w-full rounded-2xl shadow-lg"
                                        />
                                    </div>

                                    {/* Analysis */}
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Scene Description</h4>
                                            <p className="text-sm text-gray-700 leading-relaxed">
                                                {selectedImage.analysis.scene_description}
                                            </p>
                                        </div>

                                        {selectedImage.analysis.product_insights && (
                                            <>
                                                <div>
                                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Product Category</h4>
                                                    <div className="text-lg font-bold text-gray-900">
                                                        {selectedImage.analysis.product_insights.category}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Dominant Colors</h4>
                                                    <div className="flex gap-2">
                                                        {selectedImage.analysis.product_insights.colors.map((color, i) => (
                                                            <div key={i} className="px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-700">
                                                                {color}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div>
                                                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Key Features</h4>
                                                    <ul className="space-y-2">
                                                        {selectedImage.analysis.product_insights.key_features.map((feature, i) => (
                                                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                                                <ArrowRight size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                                                                {feature}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </>
                                        )}

                                        <div>
                                            <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Technical Analysis</h4>
                                            <div className="grid grid-cols-2 gap-3 text-xs">
                                                <div>
                                                    <span className="text-gray-500">Quality:</span>
                                                    <span className="ml-2 font-bold">{selectedImage.analysis.technical_analysis.image_quality}</span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500">Lighting:</span>
                                                    <span className="ml-2 font-bold">{selectedImage.analysis.technical_analysis.lighting}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
