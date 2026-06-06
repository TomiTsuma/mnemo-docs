import ModulePage from '../components/ModulePage';
import { mlRuntimeHero } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'ML Infrastructure',
    items: [
      {
        icon: 'psychology_alt',
        title: 'Native ML Operations',
        description: 'Built-in machine learning operations without external dependencies.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">IN-DB ML</span>
              <p className="font-body-md text-on-surface-variant mt-2">Train and deploy models directly within the database, eliminating data movement overhead</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">MODEL SERVING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Real-time inference with sub-millisecond prediction latency</p>
            </div>
          </div>
        )
      },
      {
        icon: 'functions',
        title: 'Supported Algorithms',
        description: 'Comprehensive library of ML algorithms for common use cases.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">SUPERVISED</span>
              <p className="font-body-md text-on-surface-variant mt-1">Linear/Logistic Regression, Decision Trees, Random Forest, Gradient Boosting</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">UNSUPERVISED</span>
              <p className="font-body-md text-on-surface-variant mt-1">K-Means, DBSCAN, PCA, t-SNE</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'ML Features',
    items: [
      {
        icon: 'auto_awesome',
        title: 'Feature Engineering',
        description: 'Automated feature extraction and transformation pipelines.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Create training pipeline</span><br/>
            {'CREATE MODEL customer_churn'}<br/>
            {'FROM training_data'}<br/>
            {'PREDICT churn_risk'}<br/>
            {'USING random_forest'}
          </div>
        )
      },
      {
        icon: 'model_training',
        title: 'Model Training',
        description: 'Distributed training with automatic hyperparameter tuning.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Automatic feature scaling and encoding</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Cross-validation with stratified sampling</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Model versioning and rollback support</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Performance',
    items: [
      {
        icon: 'speed',
        title: 'Training Speed',
        description: 'Optimized for large-scale training on distributed data.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">TRAINING SPEED</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10x faster</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">INFERENCE LATENCY</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 1ms</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function MLRuntime() {
  return (
    <ModulePage
      title="Machine Learning Runtime"
      description="Native machine learning infrastructure that enables in-database model training, serving, and feature engineering without data movement or external dependencies."
      heroImage={mlRuntimeHero}
      heroImageAlt="ML runtime hub connecting training jobs, feature sets, deployment, and prediction"
      heroImageCaption="AXONOMETRIC BLUEPRINT · ML RUNTIME MODULE"
      sections={sections}
    />
  );
}
