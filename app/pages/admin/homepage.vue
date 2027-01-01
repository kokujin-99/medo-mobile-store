<script setup lang="ts">
definePageMeta({ layout: "admin", middleware: "admin", i18n: false, titleKey: "title.settings" });
const api = useAdminApi();
const toast = useToast();
type HeroConfig = { title_en:string; title_ar:string; lead_en:string; lead_ar:string; core:string; floating:string[] };
const blank = ():HeroConfig => ({title_en:"",title_ar:"",lead_en:"",lead_ar:"",core:"",floating:["","",""]});
const form = reactive<HeroConfig>(blank());
const busy = ref(false);
const imageFields = ["Main centre image","Floating image 1","Floating image 2","Floating image 3"];
const images = computed(()=>[form.core,...form.floating]);
const runtime = useRuntimeConfig();
function imageUrl(path:string){return !path?"":/^https?:\/\//i.test(path)||path.startsWith("/")?path:`${runtime.public.imageBase}/${path}`;}
onMounted(async()=>{
 const result=await api<{config?:Partial<HeroConfig>}>("/api/admin/homepage-hero");
 Object.assign(form,blank(),result?.config||{});
 form.floating=[result?.config?.floating?.[0]||"",result?.config?.floating?.[1]||"",result?.config?.floating?.[2]||""];
});
async function uploadImage(event:Event,index:number){
 const target=event.target as HTMLInputElement;
 const file=target.files?.[0];
 if(!file)return;
 const data=new FormData();
 data.append("file",file);
 busy.value=true;
 try{
  const result=await api<{path:string}>("/api/admin/homepage-hero/upload",{method:"POST",body:data});
  if(index===0)form.core=result.path; else form.floating[index-1]=result.path;
  toast.push("Image uploaded. Save or publish to apply it.");
 }finally{busy.value=false;target.value="";}
}
async function save(publish:boolean){
 busy.value=true;
 try{await api("/api/admin/homepage-hero",{method:"PUT",body:{config:{...form},publish}});toast.push(publish?"Homepage published successfully.":"Draft saved.");}
 finally{busy.value=false;}
}
</script>
<template>
 <section class="panel">
  <div class="row" style="justify-content:space-between;align-items:center;gap:12px"><div><h2>Homepage hero editor</h2><p class="mu sm">Edit the hero text and four images independently. Use a full image URL or a path from the product-images storage bucket.</p></div><a class="btn btn-o" href="/" target="_blank" rel="noopener">View homepage ↗</a></div>
  <form class="form-g" @submit.prevent="save(false)">
   <div><label>English heading</label><input v-model="form.title_en" maxlength="140" placeholder="Your mobile world. One trusted destination." /></div>
   <div><label>Arabic heading</label><input v-model="form.title_ar" dir="rtl" maxlength="140" /></div>
   <div><label>English description</label><textarea v-model="form.lead_en" rows="3" maxlength="400" /></div>
   <div><label>Arabic description</label><textarea v-model="form.lead_ar" dir="rtl" rows="3" maxlength="400" /></div>
   <div v-for="(name,i) in imageFields" :key="name" style="grid-column:1/-1">
    <label>{{name}}</label>
    <input v-if="i===0" v-model="form.core" dir="ltr" placeholder="https://... or folder/image.webp" />
    <input v-else v-model="form.floating[i-1]" dir="ltr" placeholder="https://... or folder/image.webp" />\n    <input type="file" accept="image/*" :disabled="busy" @change="uploadImage($event,i)" />
    <img v-if="images[i]" :src="imageUrl(images[i])" alt="Hero image preview" style="width:130px;height:100px;object-fit:cover;border-radius:10px;margin-top:8px" />
   </div>
   <div class="row" style="grid-column:1/-1;gap:10px;flex-wrap:wrap">
    <button class="btn btn-o" type="submit" :disabled="busy">{{busy?"Saving…":"Save draft"}}</button>
    <button class="btn btn-dark" type="button" :disabled="busy" @click="save(true)">{{busy?"Saving…":"Publish homepage"}}</button>
   </div>
  </form>
  <p class="mu sm">A blank image field keeps the existing featured-product image in that position. Publishing updates the live homepage; saving a draft does not.</p>
 </section>
</template>
